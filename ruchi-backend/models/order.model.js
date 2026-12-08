const { DataTypes } = require("sequelize");
const { ORDER_STATUS, PAYMENT_STATUS, DELIVERY_STATUS } = require("../config/constants");

module.exports = (sequelize) => {
  return sequelize.define("Order", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

    restaurantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    userId: {
      type: DataTypes.INTEGER,
    },

    // 💰 PRICING
    originalAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      defaultValue: 0,
    },

    taxAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      defaultValue: 0,
    },

    deliveryFee: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      defaultValue: 0,
    },

    platformFee: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      defaultValue: 0,
    },

    totalAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    discount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    couponCode: {
      type: DataTypes.STRING,
    },

    discountFundedBy: {
      type: DataTypes.ENUM("restaurant", "platform", "none"),
      defaultValue: "none",
    },

    restaurantFundedDiscount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    platformFundedDiscount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    platformCommission: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    restaurantEarning: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    deliveryEarning: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    distanceKm: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    // 💳 PAYMENT
    paymentMethod: {
      type: DataTypes.STRING,
      defaultValue: "cash",
    },

    gatewayTransactionId: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // 📦 ORDER STATUS
    status: {
      type: DataTypes.ENUM(...Object.values(ORDER_STATUS)),
      defaultValue: ORDER_STATUS.PENDING,
    },

    paymentStatus: {
      type: DataTypes.ENUM(...Object.values(PAYMENT_STATUS)),
      defaultValue: PAYMENT_STATUS.PENDING,
    },

    deliveryAddress: {
      type: DataTypes.STRING,
    },

    // 🚚 DELIVERY PARTNER
    deliveryPartnerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    // 📍 DELIVERY STATUS
    deliveryStatus: {
      type: DataTypes.ENUM(...Object.values(DELIVERY_STATUS)),
      defaultValue: DELIVERY_STATUS.NOT_ASSIGNED,
    },

    deliveryOtp: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },

    assignmentExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // ⏱️ TRACKING
    pickedAt: {
      type: DataTypes.DATE,
    },

    deliveredAt: {
      type: DataTypes.DATE,
    },

    // 📍 LIVE LOCATION (optional)
    deliveryLat: {
      type: DataTypes.FLOAT,
    },

    deliveryLng: {
      type: DataTypes.FLOAT,
    },
  }, {
    tableName: "Orders",
    timestamps: true,
    indexes: [
      {
        name: "idx_orders_user_created",
        fields: ["userId", "createdAt"],
      },
      {
        name: "idx_orders_restaurant_status",
        fields: ["restaurantId", "status"],
      },
      {
        name: "idx_orders_delivery_partner_status",
        fields: ["deliveryPartnerId", "deliveryStatus"],
      },
    ],
  });
};
