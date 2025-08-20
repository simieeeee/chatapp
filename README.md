# 🚀 Chat App - Ứng dụng Chat Trực Tuyến

Ứng dụng chat thời gian thực được xây dựng với Next.js, TypeScript, Firebase và Tailwind CSS.

## ✨ Tính Năng

- 🔐 **Đăng nhập Google** - Xác thực an toàn với Firebase Auth
- 💬 **Chat thời gian thực** - Tin nhắn được đồng bộ ngay lập tức
- 📷 **Gửi ảnh** - Upload và chia sẻ hình ảnh
- 🎤 **Tin nhắn thoại** - Ghi âm và gửi tin nhắn giọng nói
- 👤 **Trạng thái online/offline** - Theo dõi người dùng đang hoạt động
- 📱 **Responsive** - Tương thích với mọi thiết bị
- 🔔 **Thông báo push** (sẵn sàng để tích hợp)

## 🛠️ Công Nghệ Sử Dụng

- **Frontend**: Next.js 15, React, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Firebase (miễn phí)
  - Authentication (Google OAuth)
  - Firestore Database
  - Cloud Messaging
- **File Storage**: Cloudinary (miễn phí 25GB/tháng)
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## 🚀 Bắt Đầu

### 1. Thiết lập Firebase

1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Tạo project mới
3. Kích hoạt Authentication và chọn Google làm provider
4. Tạo Firestore Database (chế độ test)
5. ❌ **KHÔNG cần kích hoạt Storage** (sử dụng Cloudinary thay thế)
6. Sao chép config Firebase

### 2. Thiết lập Cloudinary (Miễn phí)

1. Truy cập [Cloudinary](https://cloudinary.com/) và đăng ký miễn phí
2. Vào Settings > Upload presets
3. Tạo upload preset mới với mode "Unsigned"
4. Sao chép Cloud Name và Upload Preset Name

### 3. Cấu hình Environment Variables

Cập nhật file `.env.local` với thông tin Firebase và Cloudinary:

```env
# Firebase Configuration (chỉ cần Authentication và Firestore)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Cloudinary Configuration (miễn phí 25GB/tháng)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

### 4. Cài đặt và chạy

```bash
# Cài đặt dependencies (đã cài sẵn)
npm install

# Chạy development server
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem ứng dụng.

## 📝 Firebase Security Rules

### Firestore Rules (chỉ cần Firestore, không cần Storage)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Cho phép đọc/ghi tin nhắn khi đã đăng nhập
    match /messages/{messageId} {
      allow read, write: if request.auth != null;
    }
    
    // Cho phép đọc/ghi thông tin user
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 💰 Chi Phí Sử Dụng (Hoàn toàn miễn phí!)

### Firebase (Miễn phí)
- **Authentication**: Unlimited users
- **Firestore**: 1GB storage, 50,000 reads/day, 20,000 writes/day
- **Cloud Messaging**: Unlimited

### Cloudinary (Miễn phí)
- **Storage**: 25GB
- **Bandwidth**: 25GB/tháng
- **Transformations**: 25,000/tháng
- **Upload**: Unlimited

## 🎯 Cách Sử Dụng

1. **Đăng nhập**: Click "Đăng nhập với Google"
2. **Gửi tin nhắn**: Nhập text và nhấn Send
3. **Gửi ảnh**: Click icon ảnh và chọn file
4. **Ghi âm**: Giữ icon mic để ghi âm, thả ra để gửi
5. **Đăng xuất**: Click icon logout ở góc phải

⭐️ **Lưu ý**: 
- Bạn cần thiết lập Firebase config (chỉ Auth + Firestore) trước khi sử dụng
- Thiết lập Cloudinary để upload ảnh/âm thanh miễn phí
- Tất cả dịch vụ đều có gói miễn phí hào phóng!
