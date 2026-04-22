import TelegramBot from 'node-telegram-bot-api';
import { User } from '../models/User.js';
import { MenuItem } from '../models/MenuItem.js';
import { Order } from '../models/Order.js';
import Table from '../models/Table.js';

let bot: TelegramBot;

// Store user cart in memory (in production, use SessionStore)
const userCarts = new Map<string, any>();
const userMenus = new Map<string, any>();
const userOrderState = new Map<string, any>(); // Track order type and table selection
const userServedOrders = new Map<string, Set<string>>(); // Track notified served orders

interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

const keyboard = {
  mainMenu: {
    reply_markup: {
      inline_keyboard: [
        [{ text: '🍽️ View Menu', callback_data: 'view_menu' }],
        [{ text: '🛒 Cart', callback_data: 'view_cart' }],
        [{ text: '📦 My Orders', callback_data: 'my_orders' }],
      ],
    },
  },
  orderType: {
    reply_markup: {
      keyboard: [
        [{ text: '🏪 Dine In' }],
        [{ text: '🚚 Delivery' }],
      ],
      one_time_keyboard: true,
      resize_keyboard: true,
    },
  },
};

export const initTelegramBot = () => {
  const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const ALLOWED_TELEGRAM_IDS = (process.env.ALLOWED_TELEGRAM_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
  
  if (!TOKEN) {
    console.error('❌ TELEGRAM_BOT_TOKEN not found in environment variables');
    return;
  }

  bot = new TelegramBot(TOKEN, { polling: true });
  console.log('✅ Telegram Bot initialized');

  // Check for served orders and notify users every 20 seconds
  setInterval(async () => {
    try {
      const users = await User.find({ telegramUserId: { $exists: true, $ne: null } });
      
      for (const user of users) {
        if (!user.telegramUserId) continue;
        
        const userId = user.telegramUserId.toString();
        const notifiedOrders = userServedOrders.get(userId) || new Set<string>();
        
        // Find recent served orders
        const servedOrders = await Order.find({
          userId: user._id,
          status: { $in: ['served', 'completed'] },
          updatedAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) }, // Last 5 minutes
        });
        
        for (const order of servedOrders) {
          if (!notifiedOrders.has(order._id.toString())) {
            // Send thank you message
            bot.sendMessage(
              userId,
              `✅ **Your Order is Ready!**\n\nOrder ID: ${order.orderNumber}\n\nThank you for your order! 🙏\n\nPlease come again soon! 😊\n\n/start to place a new order`
            );
            
            notifiedOrders.add(order._id.toString());
            userServedOrders.set(userId, notifiedOrders);
          }
        }
      }
    } catch (error) {
      console.error('Error checking served orders:', error);
    }
  }, 20000); // Check every 20 seconds

  function isTelegramAdmin(id?: string) {
    if (!id) return false;
    if (ALLOWED_TELEGRAM_IDS.length === 0) return false;
    return ALLOWED_TELEGRAM_IDS.includes(id.toString());
  }

  // Start command
  bot.onText(/\/start/, async (msg: any) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id.toString();

    if (!userId) return;

    // Create or get user
    let user = await User.findOne({ telegramUserId: userId });
    if (!user) {
      user = new User({
        name: msg.from?.first_name || 'Telegram User',
        email: `telegram_${userId}@restaurant.local`,
        phone: '0000000000',
        password: 'telegram_user',
        role: 'user',
        telegramUserId: userId,
      });
      await user.save();
    }

    // Show customer code
    bot.sendMessage(
      chatId,
      `👋 Welcome to The Culinary Architect!\n\nHi ${msg.from?.first_name}, your unique customer ID is:\n\n🆔 <code>${user.customerCode}</code>\n\nSave this ID for your orders!`,
      {
        ...keyboard.mainMenu,
        parse_mode: 'HTML',
      }
    );
  });

  // Admin summary (restricted to configured telegram ids)
  bot.onText(/\/admin/, async (msg: any) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id.toString();

    if (!userId) return;
    if (!isTelegramAdmin(userId)) {
      bot.sendMessage(chatId, '❌ Unauthorized. You do not have admin access to this bot.');
      return;
    }

    try {
      const tables = await Table.find({}).lean();
      const active = tables.filter((t: any) => t.status && t.status !== 'available');
      if (active.length === 0) {
        bot.sendMessage(chatId, 'No active/reserved tables right now.');
        return;
      }

      let msgText = '🔔 Active Tables\n\n';
      for (const t of active) {
        let line = `Table ${t.tableNumber} — ${t.status}`;
        if (t.currentOrderId) {
          const order = await Order.findById(t.currentOrderId).lean();
          if (order && order.userId) {
            const user = await User.findById(order.userId).lean();
            line += ` — Order: ${order.orderNumber} by ${user?.name || 'Guest'} (${user?.email || 'no-email'})`;
          } else {
            line += ` — Order: ${t.currentOrderId}`;
          }
        }
        msgText += line + '\n';
      }

      bot.sendMessage(chatId, msgText);
    } catch (err) {
      console.error('Admin summary error:', err);
      bot.sendMessage(chatId, '❌ Failed to fetch admin summary');
    }
  });

  // Get my ID command
  bot.onText(/\/myid/, async (msg: any) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id.toString();

    if (!userId) return;

    try {
      const user = await User.findOne({ telegramUserId: userId });
      if (!user) {
        bot.sendMessage(chatId, '❌ You are not registered. Please send /start first!');
        return;
      }

      bot.sendMessage(
        chatId,
        `🆔 Your Customer ID:\n\n<code>${user.customerCode}</code>\n\nUse this ID when ordering!`,
        { parse_mode: 'HTML' }
      );
    } catch (err) {
      console.error('Get ID error:', err);
      bot.sendMessage(chatId, '❌ Failed to retrieve your ID');
    }
  });

  // Callback query handler
  bot.on('callback_query', async (query: any) => {
    const chatId = query.message?.chat.id;
    const userId = query.from?.id.toString();

    if (!chatId || !userId) return;

    // Check if user is registered (has sent /start)
    const user = await User.findOne({ telegramUserId: userId });
    if (!user) {
      bot.sendMessage(chatId, '❌ Please send /start first to register!');
      bot.answerCallbackQuery(query.id);
      return;
    }

    switch (query.data) {
      case 'view_menu':
        await handleViewMenu(chatId, userId);
        break;
      case 'view_cart':
        await handleViewCart(chatId, userId);
        break;
      case 'my_orders':
        await handleMyOrders(chatId, userId);
        break;
      default:
        if (query.data?.startsWith('add_item_')) {
          const itemId = query.data.replace('add_item_', '');
          await handleAddToCart(chatId, userId, itemId);
        } else if (query.data?.startsWith('qty_')) {
          const parts = query.data.split('_');
          const itemId = parts[1];
          const qty = parseInt(parts[2]);
          await handleSetQuantity(chatId, userId, itemId, qty);
        } else if (query.data === 'checkout') {
          await handleCheckout(chatId, userId);
        }
    }

    bot.answerCallbackQuery(query.id);
  });

  // Message handler for category selection
  bot.on('message', async (msg: any) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id.toString();
    const text = msg.text;

    if (!userId) return;

    // Skip if it's a command
    if (text?.startsWith('/')) return;

    // Check if user is registered (has sent /start)
    const user = await User.findOne({ telegramUserId: userId });
    if (!user) {
      bot.sendMessage(chatId, '❌ Please send /start first to register!');
      return;
    }

    // Category selection
    const categories = ['Appetizers', 'Mains', 'Sides', 'Desserts', 'Beverages', 'Cocktails'];
    if (categories.includes(text || '')) {
      await handleCategorySelect(chatId, userId, text || '');
    } else if (text === '✅ Confirm Order') {
      await handleCheckout(chatId, userId);
    } else if (text === '🔙 Back to Menu') {
      await handleViewMenu(chatId, userId);
    } else if (text === '🏪 Dine In' || text === '🚚 Delivery') {
      const orderType = text === '🏪 Dine In' ? 'dine-in' : 'delivery';
      if (orderType === 'dine-in') {
        await handleShowTableSelection(chatId, userId);
      } else {
        userOrderState.set(userId, { orderType: 'delivery', selectedTable: null });
        await handleViewMenu(chatId, userId);
      }
    } else if (text?.startsWith('Table ')) {
      // Handle table selection
      const tableNumber = text.split(' ')[1];
      await handleTableSelect(chatId, userId, tableNumber);
    }
  });
};

async function handleViewMenu(chatId: string | number, userId: string) {
  // Check if order type is already selected
  const orderState = userOrderState.get(userId);
  
  if (!orderState) {
    // Show order type selection first
    bot.sendMessage(
      chatId,
      '🎯 **What type of order?**',
      keyboard.orderType
    );
    return;
  }

  const categories = ['Appetizers', 'Mains', 'Sides', 'Desserts', 'Beverages', 'Cocktails'];

  const menuKeyboard = {
    reply_markup: {
      keyboard: categories.map((cat) => [{ text: cat }]),
      one_time_keyboard: true,
      resize_keyboard: true,
    },
  };

  bot.sendMessage(
    chatId,
    '📋 Select a category:',
    menuKeyboard
  );
}

async function handleCategorySelect(chatId: string | number, userId: string, category: string) {
  const items = await MenuItem.find({ category, isActive: true, isAvailable: true });

  if (items.length === 0) {
    bot.sendMessage(chatId, `❌ No items available in ${category}`);
    return;
  }

  const categoryKeyboard = {
    reply_markup: {
      inline_keyboard: items.map((item) => [
        {
          text: `${item.name} - ₹${item.price}`,
          callback_data: `add_item_${item._id}`,
        },
      ]),
    },
  };

  let message = `🍽️ **${category}**\n\n`;
  items.forEach((item) => {
    message += `• **${item.name}** - ₹${item.price}\n  ${item.description}\n\n`;
  });

  bot.sendMessage(chatId, message, categoryKeyboard);
}

async function handleAddToCart(chatId: string | number, userId: string, itemId: string) {
  const item = await MenuItem.findById(itemId);
  if (!item) {
    bot.sendMessage(chatId, '❌ Item not found');
    return;
  }

  if (!userCarts.has(userId)) {
    userCarts.set(userId, []);
  }

  const cart = userCarts.get(userId) || [];
  const existingItem = cart.find((i: CartItem) => i.menuItemId === itemId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      menuItemId: itemId,
      name: item.name,
      price: item.price,
      quantity: 1,
    });
  }

  userCarts.set(userId, cart);

  const actionKeyboard = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: '➕ Add More', callback_data: 'view_menu' },
          { text: '🛒 View Cart', callback_data: 'view_cart' },
        ],
      ],
    },
  };

  bot.sendMessage(chatId, `✅ Added **${item.name}** to cart!`, actionKeyboard);
}

async function handleViewCart(chatId: string | number, userId: string) {
  const cart = userCarts.get(userId) || [];

  if (cart.length === 0) {
    bot.sendMessage(chatId, '🛒 Your cart is empty');
    return;
  }

  let total = 0;
  let message = '🛒 **Your Cart**\n\n';

  cart.forEach((item: CartItem, idx: number) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    message += `${idx + 1}. ${item.name}\n   ₹${item.price} x ${item.quantity} = ₹${subtotal}\n\n`;
  });

  message += `\n**Total: ₹${total.toFixed(2)}**`;

  const cartKeyboard = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: '✅ Checkout', callback_data: 'checkout' },
          { text: '🔙 Back', callback_data: 'view_menu' },
        ],
      ],
    },
  };

  bot.sendMessage(chatId, message, cartKeyboard);
}

async function handleSetQuantity(
  chatId: string | number,
  userId: string,
  itemId: string,
  quantity: number
) {
  const cart = userCarts.get(userId) || [];
  const item = cart.find((i: CartItem) => i.menuItemId === itemId);

  if (item) {
    if (quantity <= 0) {
      userCarts.set(
        userId,
        cart.filter((i: CartItem) => i.menuItemId !== itemId)
      );
    } else {
      item.quantity = quantity;
    }
  }

  handleViewCart(chatId, userId);
}

async function handleCheckout(chatId: string | number, userId: string) {
  const cart = userCarts.get(userId) || [];

  if (cart.length === 0) {
    bot.sendMessage(chatId, '🛒 Your cart is empty');
    return;
  }

  try {
    const user = await User.findOne({ telegramUserId: userId });
    if (!user) {
      bot.sendMessage(chatId, '❌ You are not registered. Please send /start first!');
      return;
    }

    const orderState = userOrderState.get(userId) || { orderType: 'delivery' };

    const totalAmount = cart.reduce(
      (sum: number, item: CartItem) => sum + item.price * item.quantity,
      0
    );

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const orderData: any = {
      orderNumber,
      userId: user._id,
      telegramUserId: userId,
      items: cart,
      orderType: orderState.orderType || 'delivery',
      totalAmount,
      paymentStatus: 'pending',
      status: 'pending',
    };

    // Add table ID if dine-in
    if (orderState.orderType === 'dine-in' && orderState.selectedTable) {
      orderData.tableId = orderState.selectedTable;
      
      // Reserve the table
      await Table.findByIdAndUpdate(
        orderState.selectedTable,
        {
          status: 'reserved',
          currentOrderId: null,
        }
      );
    }

    const order = new Order(orderData);
    await order.save();
    userCarts.delete(userId);
    userOrderState.delete(userId);

    const orderTypeEmoji = orderState.orderType === 'dine-in' ? '🏪' : '🚚';
    const tableInfo = orderState.orderType === 'dine-in' ? `\nTable: ${orderState.tableNumber}` : '';

    bot.sendMessage(
      chatId,
      `✅ **Order Placed Successfully!**\n\n${orderTypeEmoji} Order Type: ${orderState.orderType === 'dine-in' ? 'Dine In' : 'Delivery'}${tableInfo}\nOrder ID: ${orderNumber}\nTotal: ₹${totalAmount.toFixed(2)}\n\nYour order will be prepared. You'll receive updates here.`
    );

    // Notify admin about new order
    const adminUsers = await User.find({ role: 'admin' });
    adminUsers.forEach((admin) => {
      if (admin.telegramUserId) {
        const tableMsg = orderState.orderType === 'dine-in' ? `\nTable: ${orderState.tableNumber}` : '';
        bot.sendMessage(
          admin.telegramUserId,
          `🔔 **New Order Received**\n\n${orderTypeEmoji} Order ID: ${orderNumber}\nCustomer: ${user.name}\nTotal: ₹${totalAmount.toFixed(2)}${tableMsg}`
        );
      }
    });
  } catch (error) {
    console.error('Checkout error:', error);
    bot.sendMessage(chatId, '❌ Error placing order. Please try again.');
  }
}

async function handleMyOrders(chatId: string | number, userId: string) {
  const user = await User.findOne({ telegramUserId: userId });
  if (!user) {
    bot.sendMessage(chatId, '❌ User not found');
    return;
  }

  const orders = await Order.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5);

  if (orders.length === 0) {
    bot.sendMessage(chatId, '📦 You have no orders yet');
    return;
  }

  let message = '📦 **Your Recent Orders**\n\n';
  orders.forEach((order) => {
    message += `Order ID: ${order.orderNumber}\nStatus: ${order.status}\nTotal: ₹${order.totalAmount}\n\n`;
  });

  bot.sendMessage(chatId, message);
}

async function handleShowTableSelection(chatId: string | number, userId: string) {
  try {
    const availableTables = await Table.find({ status: 'available' }).sort({ tableNumber: 1 });
    
    if (availableTables.length === 0) {
      bot.sendMessage(chatId, '❌ No tables available right now. Please try later.');
      return;
    }

    let message = '🪑 **Select Your Table**\n\n';
    const keyboard = {
      reply_markup: {
        keyboard: availableTables.map((table: any) => [{ text: `Table ${table.tableNumber} (${table.capacity} seats)` }]),
        one_time_keyboard: true,
        resize_keyboard: true,
      },
    };

    bot.sendMessage(chatId, message, keyboard);
  } catch (error) {
    bot.sendMessage(chatId, '❌ Error loading tables. Please try again.');
  }
}

async function handleTableSelect(chatId: string | number, userId: string, tableNumber: string) {
  try {
    const table = await Table.findOne({ tableNumber: parseInt(tableNumber) });
    
    if (!table) {
      bot.sendMessage(chatId, '❌ Table not found');
      return;
    }

    if (table.status !== 'available') {
      bot.sendMessage(chatId, '❌ Table is no longer available');
      return;
    }

    // Store table selection
    userOrderState.set(userId, {
      orderType: 'dine-in',
      selectedTable: table._id.toString(),
      tableNumber: table.tableNumber,
    });

    // Now show the menu
    const categories = ['Appetizers', 'Mains', 'Sides', 'Desserts', 'Beverages', 'Cocktails'];
    const menuKeyboard = {
      reply_markup: {
        keyboard: [
          ...categories.map((cat) => [{ text: cat }]),
          [{ text: '✅ Confirm Order' }],
          [{ text: '🔙 Back to Menu' }],
        ],
        one_time_keyboard: true,
        resize_keyboard: true,
      },
    };

    bot.sendMessage(
      chatId,
      `✅ Table ${table.tableNumber} selected! (${table.capacity} seats)\n\n📋 Now select items from the menu:`,
      menuKeyboard
    );
  } catch (error) {
    console.error('Error selecting table:', error);
    bot.sendMessage(chatId, '❌ Error selecting table. Please try again.');
  }
}

export default bot;
