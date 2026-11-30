Tôi có module GPTContentWriter
Tuy nhiên tôi đang bị lẫn lộn code giữa 2 framework là Hapi và ExpressJS
Tôi muốn migrate toàn bộ code sang ExpressJS
Tuy nhiên tôi muốn là phần config router (config, validate, middleware) thì phải sử dụng theo format cũ (index_hapi.js và GPTContentWriterRoute.js).
các URL mới được định nghĩa trong GPTContentWriter/route/index.js hãy sửa lại GPTContentWriter/route/index.js và GPTContentWriterRoute.js để đáp ứng yêu cầu trên.

Tôi gửi thêm đính kèm route.js và middleware.js để bạn xem có cần bổ sung hàm logic gì thì bổ sung