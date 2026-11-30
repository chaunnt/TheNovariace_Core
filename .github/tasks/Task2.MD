Task liên quan đến ZWorld
Viết 1 API ZWorldUser user/registerByUserName (xoá user/Register)
- body cần truyền là username
- kiểm tra xem có file thông tin user trong running/ZWorldUser không, file thông tin user sẽ bao gồm dạng <username>_<AppUserUUID>.json (apikey chính là AppUserUUID)
- Có thông tin thì trả về toàn bộ thông tin file
- Không có thông tin thì tạo 1 file để bắt đầu lưu thông tin user và thông báo đăng ký thành công và trả về toàn bộ thông tin file. bao gồm username và AppUserUUID
Lưu ý: AppUserUUID được tạo thành từ username + thời gian hiện tại + ENV.secret để tạo thành 1 chuỗi giống UUID. 