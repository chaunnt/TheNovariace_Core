Task liên quan đến ZWorld
Viết 1 API ZWorldUser user/getUserDetail
- kiểm tra xem có file thông tin user trong running/ZWorldUser không, file thông tin user sẽ bao gồm dạng <username>_<AppUserUUID>.json (apikey chính là AppUserUUID)
- Có thông tin thì trả về toàn bộ thông tin file
- Không có thông tin thì báo lỗi chưa đăng ký và hướng dẫn họ mở về trang frontend (theo env WEB_HOST_URL) để đăng ký