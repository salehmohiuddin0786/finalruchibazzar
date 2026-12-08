const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define("Restaurant", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    ownerName: DataTypes.STRING,
    ownerPhone: DataTypes.STRING,
    ownerEmail: DataTypes.STRING,

    restaurantPhone: DataTypes.STRING,
    restaurantEmail: DataTypes.STRING,

    address: DataTypes.TEXT,
    landmark: DataTypes.STRING,
    pincode: DataTypes.STRING,
    city: DataTypes.STRING,
    state: DataTypes.STRING,

    latitude: DataTypes.FLOAT,
    longitude: DataTypes.FLOAT,

    logo: DataTypes.STRING,
    coverImage: DataTypes.STRING,

    fssaiNumber: DataTypes.STRING,
    fssaiDocument: DataTypes.STRING,

    gstNumber: DataTypes.STRING,
    gstDocument: DataTypes.STRING,

    panNumber: DataTypes.STRING,
    panCard: DataTypes.STRING,

    registrationCertificate: DataTypes.STRING,
    businessType: DataTypes.STRING,

    cuisines: {
      type: DataTypes.TEXT,
      get() {
        const value = this.getDataValue("cuisines");
        if (!value) return [];
        if (Array.isArray(value)) return value;
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [String(parsed)];
        } catch {
          return typeof value === "string"
            ? value.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
        }
      },
      set(value) {
        if (Array.isArray(value)) {
          this.setDataValue("cuisines", JSON.stringify(value));
        } else if (typeof value === "string") {
          try {
            const parsed = JSON.parse(value);
            this.setDataValue(
              "cuisines",
              JSON.stringify(Array.isArray(parsed) ? parsed : [value])
            );
          } catch {
            const arrayVal = value.split(",").map((s) => s.trim()).filter(Boolean);
            this.setDataValue("cuisines", JSON.stringify(arrayVal));
          }
        } else {
          this.setDataValue("cuisines", JSON.stringify([]));
        }
      },
    },

    foodType: DataTypes.STRING,
    preparationTime: DataTypes.INTEGER,
    minimumOrderValue: DataTypes.DECIMAL(12, 2),
    deliveryRadius: DataTypes.FLOAT,

    openingTime: DataTypes.STRING,
    closingTime: DataTypes.STRING,

    dineIn: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    takeaway: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    accountHolderName: DataTypes.STRING,
    bankName: DataTypes.STRING,
    accountNumber: DataTypes.STRING,
    ifscCode: DataTypes.STRING,
    upiId: DataTypes.STRING,

    cancelledCheque: DataTypes.STRING,

    outletPhotos: {
      type: DataTypes.TEXT,
      get() {
        const value = this.getDataValue("outletPhotos");
        if (!value) return [];
        if (Array.isArray(value)) return value;
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [String(parsed)];
        } catch {
          return typeof value === "string"
            ? value.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
        }
      },
      set(value) {
        if (Array.isArray(value)) {
          this.setDataValue("outletPhotos", JSON.stringify(value));
        } else if (typeof value === "string") {
          try {
            const parsed = JSON.parse(value);
            this.setDataValue(
              "outletPhotos",
              JSON.stringify(Array.isArray(parsed) ? parsed : [value])
            );
          } catch {
            this.setDataValue("outletPhotos", JSON.stringify(value ? [value] : []));
          }
        } else {
          this.setDataValue("outletPhotos", JSON.stringify([]));
        }
      },
    },

    menuPdf: DataTypes.STRING,

    aboutRestaurant: DataTypes.TEXT,
    popularDishes: DataTypes.TEXT,
    referralCode: DataTypes.STRING,

    isPhoneVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    isApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    commissionRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 2,
    },

    isOpen: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  });
};