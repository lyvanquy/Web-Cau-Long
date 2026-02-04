# BadmintonShop - E-commerce Website

Website thương mại điện tử bán sản phẩm cầu lông với tích hợp AI Chatbot thông minh.

## 🚀 Tính năng

-   🛒 **E-commerce đầy đủ**: Sản phẩm, giỏ hàng, thanh toán Stripe
-   🤖 **AI Chatbot**: Tư vấn sản phẩm thông minh với Google Gemini
-   👤 **Quản lý user**: Đăng nhập social (Facebook/Google), phân quyền
-   📊 **Analytics**: Dashboard thống kê doanh thu, khách hàng
-   💳 **Thanh toán**: Tích hợp Stripe payment
-   ⭐ **Reviews & Wishlist**: Đánh giá và yêu thích sản phẩm

## 🛠️ Tech Stack

**Backend:**

-   Node.js + Express + Sequelize
-   PostgreSQL + Redis
-   Google Gemini AI + Stripe

**Frontend:**

-   React 18 + TypeScript + Vite
-   Redux Toolkit + Tailwind CSS
-   Ant Design + Framer Motion

## 📋 Yêu cầu

-   Node.js v16+
-   PostgreSQL v12+
-   Redis v6+
-   npm v8+

## ⚙️ Cài đặt

### 1. Clone repository

```bash
git clone <repository-url>
cd ecommerce-khang
```

### 2. Cài đặt Backend

```bash
cd be
npm install
cp .env.example .env
# Cấu hình .env với database và API keys
npm run db:migrate
npm run db:seed
npm run dev
```

### 3. Cài đặt Frontend

```bash
cd fe
npm install
cp .env.example .env
# Cấu hình VITE_API_URL
npm run dev
```

## 🔑 Environment Variables

### Backend (.env)

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=badmintonshop
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_key
STRIPE_SECRET_KEY=your_stripe_key
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3000/api
VITE_FACEBOOK_APP_ID=your_facebook_app_id
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

## 🚀 Chạy ứng dụng

### Development

```bash
# Backend
cd be && npm run dev

# Frontend
cd fe && npm run dev
```

### Production

```bash
# Backend
cd be && npm start

# Frontend
cd fe && npm run build && npm run preview
```

## 📁 Cấu trúc thư mục

```
ecommerce-khang/
├── be/                 # Backend API
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── middlewares/
│   └── package.json
│
└── fe/                 # Frontend React
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── features/
    │   ├── store/
    │   └── services/
    └── package.json
```

## 📚 API Documentation

API documentation có sẵn tại: `http://localhost:3000/api-docs` (Swagger UI)

## 🧪 Testing

```bash
# Backend tests
cd be && npm test

# Frontend tests
cd fe && npm test
```

## 🔐 Security Features

-   JWT Authentication với Refresh Token
-   Rate Limiting & XSS Protection
-   Helmet.js security headers
-   Input validation & sanitization
-   Redis caching

**Made with ❤️ using Node.js, React & AI**
