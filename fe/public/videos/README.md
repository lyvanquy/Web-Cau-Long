# Video Background Setup

## Cách thêm video background cho trang đăng nhập và đăng ký

### 1. Thêm video file
Đặt video của bạn vào thư mục này với tên: `auth-background.mp4`

### 2. Yêu cầu video
- **Định dạng**: MP4 (khuyến nghị)
- **Độ phân giải**: 1920x1080 hoặc cao hơn
- **Thời lượng**: 10-30 giây (sẽ lặp lại)
- **Dung lượng**: < 10MB để tải nhanh
- **Frame rate**: 30fps
- **Codec**: H.264

### 3. Tối ưu hóa video
```bash
# Sử dụng FFmpeg để tối ưu video
ffmpeg -i input.mp4 -vcodec libx264 -crf 28 -preset slow -c:a aac -b:a 128k -movflags +faststart auth-background.mp4
```

### 4. Video đề xuất
- Video với chuyển động nhẹ nhàng (soft motion)
- Màu sắc phù hợp với theme (xanh dương, trắng)
- Không có text hoặc logo
- Nội dung trừu tượng hoặc liên quan đến công nghệ

### 5. Fallback image
Cũng nên thêm ảnh fallback tại: `/public/images/auth-fallback.jpg`

### 6. Video mẫu có thể sử dụng
- Geometric animations
- Particle effects
- Gradient flows
- Technology/AI themed videos
- Abstract patterns

### 7. Sources cho video miễn phí
- [Pexels Videos](https://pexels.com/videos)
- [Pixabay Videos](https://pixabay.com/videos)
- [Videvo](https://videvo.net)
- [Coverr](https://coverr.co)
- [Mixkit](https://mixkit.co)

### 8. Lưu ý hiệu năng
- Video sẽ tự động play khi trang load
- Có overlay để đảm bảo text dễ đọc
- Video sẽ được muted để tránh autoplay issues
- Sử dụng preload="auto" để tải trước