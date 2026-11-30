# SampleModule

`SampleModule` là module mẫu để tham khảo khi tạo module API mới. Module này mirror cấu trúc `GPTContentWriter`, nhưng bỏ toàn bộ logic GPT/OpenAI để dễ copy cho nhiều nghiệp vụ khác.

## Flow chuẩn

```text
route/index.js
  -> route/SampleModuleRoute.js
  -> manager/SampleModuleManager.js
  -> SampleModuleFunctions.js / resourceAccess/SampleModuleResourceAccess.js
  -> API/Common/resourceAccess/CommonResourceAccess.js
```

## Cấu trúc file

```text
API/SampleModule/
  README.md
  SampleModuleConstants.js
  SampleModuleFunctions.js
  manager/
    SampleModuleManager.js
  resourceAccess/
    SampleModuleResourceAccess.js
  route/
    index.js
    SampleModuleRoute.js
  test/
    index.js
    SampleModuleFunctions.spec.js
```

## Vai trò từng layer

- `route/index.js`: khai báo danh sách endpoint `{ method, path, config }`.
- `route/SampleModuleRoute.js`: khai báo Joi validate, tags, description, handler name.
- `manager/SampleModuleManager.js`: xử lý request/response, gọi function và resourceAccess.
- `SampleModuleFunctions.js`: chứa helper/business logic thuần, không dùng `req`, `res`, không query DB trực tiếp.
- `resourceAccess/SampleModuleResourceAccess.js`: thao tác DB thông qua `CommonResourceAccess`.
- `SampleModuleConstants.js`: tập trung constants để tránh hardcode string trong code xử lý.

## Khi copy sang module mới

1. Copy thư mục `API/SampleModule` thành `API/<NewModuleName>`.
2. Đổi toàn bộ `SampleModule` theo tên module mới.
3. Đổi route path, tags, description và handler string trực tiếp trong `route/index.js` và `route/<NewModuleName>Route.js` để dễ đọc flow route.
4. Đổi table name và primary key trong `resourceAccess/<NewModuleName>ResourceAccess.js`.
5. Đổi schema Joi trong `route/<NewModuleName>Route.js`.
6. Đổi business logic trong `<NewModuleName>Functions.js` và `manager/<NewModuleName>Manager.js`.
7. Nếu muốn active route, thêm module vào `config/moduleRegistry.js`.

## Đăng ký route khi cần bật module

Mặc định `SampleModule` không được đăng ký vào `config/moduleRegistry.js` để tránh public endpoint mẫu ngoài ý muốn. Khi cần bật, thêm entry sau:

```js
{
  moduleName: 'SampleModule',
  routes: require('../API/SampleModule/route'),
  handlers: require('../API/SampleModule/manager/SampleModuleManager'),
}
```

`config/routeLoader.js` sẽ lấy `config.handler` trong route config và tìm function tương ứng trong manager export. Vì vậy handler string phải trùng chính xác với tên function export trong manager.

## Middleware bảo vệ API

Project hiện có global middleware trong `config/route.js`. Nếu một module cần route-level middleware riêng, có thể thêm `pre` trong route config:

```js
pre: [{ method: 'checkSystemApiKey' }],
```

Tên middleware phải tồn tại trong `config/middleware.js`.

## Response convention

Manager nên trả payload nội bộ, không tự wrap `success`:

```js
return res.json({ data: result });
```

Với API danh sách, giữ đủ field:

```js
return res.json({
  data: records,
  total: total,
  totalNextPage: totalNextPage,
});
```

## Test riêng SampleModule

Chạy unit test không cần DB/server:

```bash
./node_modules/.bin/mocha API/SampleModule/test/index.js --timeout 15000 --exit
```

## Lưu ý ResourceAccess

`SampleModuleResourceAccess.js` là mẫu DB-backed để tham khảo. Test mặc định không gọi DB để tránh phụ thuộc cấu hình database local. Khi copy sang module thật, kiểm tra lại schema, index, `tableName`, `primaryKeyField` và các field tìm kiếm trong `_makeQueryBuilderByFilter`.
