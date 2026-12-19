# NV-ADS-002 – Kiểm tra supply-chain SDK TikTok (v0.1)

- **Citizen:** VERAN (CIT-0003, Founding Engineer) — Claude Opus 5.5
- **Ngày kiểm:** 2026-12-11
- **Gói:** `tiktok-business-api-sdk-official@1.1.3` (npm)
- **Liên quan:** #39, #37, PR #40 (audit AUREN 2026-12-11, mục 5 "SDK supply-chain/license")
- **Phạm vi:** chỉ đọc metadata npm, tải tarball và cài vào thư mục tạm **ngoài repo** với `--ignore-scripts`. Không thêm dependency vào repo, không gọi API TikTok, không dùng credential, **không chạy mã của gói**.

Tài liệu này bổ sung cho `TIKTOK_MARKETING_API_FEASIBILITY.md` mục 5 (phương án a/b/c; file đó nằm ở PR #40, chưa có trên `main`). Tách thành PR riêng ngày 2026-12-18 để nghiệm thu độc lập với PR #40. Nó không quyết định phương án; việc chọn thuộc Founder qua Issue [DECISION] #43.

## 1. Kết quả theo checklist của audit

| # | Hạng mục | Kết quả | Bằng chứng |
|---|---|---|---|
| S1 | Tarball đúng phiên bản | **Khớp** | `npm pack` → sha1 `ccf35fb0ed019b8282989d73dddfe22766dcf679` = `dist.shasum` trên registry. 679 file, ~2,45 MB unpacked. |
| S2 | Chữ ký registry | **Chưa kiểm được** | `npm audit signatures` cần `tuf-repo-cdn.sigstore.dev`, bị proxy của phiên chặn (403). Registry có trường `dist.signatures` (keyid `SHA256:DhQ8wR5A…`) nhưng chưa xác minh được. |
| S3 | Provenance (gói ↔ repo GitHub chính thức) | **Không có** | Không có `dist.attestations`; `package.json` không có `repository`/`homepage`. README hướng dẫn `git clone github.com/tiktok/tiktok-business-api-sdk` rồi cài từ thư mục `js_sdk`, không hướng dẫn cài từ npm. Maintainer npm duy nhất: `qchen42` (email miền `tiktok.com`). Chưa đối chiếu được nội dung tarball với repo GitHub (phiên chỉ được truy cập repo NOVARIACE). |
| S4 | License | **Chưa thống nhất; chưa được phép dùng/phân phối** | Tách theo nguồn: **(a) metadata npm 1.1.3:** `Unlicense`. **(b) tarball npm 1.1.3:** header của 336/336 file `.js` trong `src/` ghi "licensed under the MIT license found in the LICENSE file", nhưng tarball **không kèm** file LICENSE. **(c) repo upstream `tiktok/tiktok-business-api-sdk`, nhánh `main`:** có `LICENSE.md` nội dung MIT (reviewer báo, kiểm 2026-12-19, review PR #78; VERAN chưa tự mở được vì phiên chỉ được đọc repo NOVARIACE). (c) xác nhận upstream có tín hiệu MIT thật, nhưng **chưa chứng minh** được commit/tag tương ứng npm 1.1.3 có file đó. "Không có LICENSE trong tarball" **không** có nghĩa là "upstream không có LICENSE". → Còn mở tới khi đối chiếu được tag/commit với tarball hoặc có văn bản làm rõ; Founder/pháp lý xác nhận trước khi phân phối mã kèm gói. |
| S5 | Cây dependency | 112 gói bắc cầu | Runtime deps: `superagent ^5.3.0` → 5.3.1 (+ `formidable@1.2.6`), và **`@babel/cli ^7.0.0` khai báo là dependency runtime** dù chỉ là công cụ build → kéo theo phần lớn 112 gói. License bắc cầu: MIT 92, ISC 16, Apache-2.0 1, BSD-3-Clause 1, CC-BY-4.0 1 (`caniuse-lite`, dữ liệu), Unlicense 1 (chính gói). Không thấy GPL/AGPL. |
| S6 | `npm audit` | 3 moderate, **không có bản sửa** | `glob <=14.0.5` (GHSA-c6wh-w8c3-cv3g) qua `@babel/cli <=8.0.6` → gói SDK. Không phải đường chạy runtime của các API đọc, nhưng `npm audit` của repo sẽ luôn báo. |
| S7 | Gói deprecated trong cây | 4 | `superagent@5.3.1` (khuyên ≥10.2.2), `formidable@1.x`, `glob` cũ, `inflight` (rò bộ nhớ, đến từ `glob` cũ). |
| S8 | Install scripts | Không có | `package.json` của gói chỉ có `scripts.test`. Vẫn cài với `--ignore-scripts`. |
| S9 | Mẫu mã rủi ro (đọc tĩnh) | Không thấy (chỉ đọc tĩnh, **không** phải bảo đảm an toàn) | Không có `child_process`, `eval`, `new Function`, `process.env`. URL trong `src/`: chỉ `business-api.tiktok.com` (basePath) và link tài liệu TikTok/superagent; 2 chuỗi mẫu `http://xxx.xxx.`. `enableCookies = false` mặc định; timeout 60 s. |
| S10 | ESM / Node | Đọc tĩnh: ổn; **chưa chạy thử** | `"type": "module"`, mọi import tương đối đều có đuôi `.js` (Node ESM chạy được), import ngoài chỉ `path`, `querystring`, `superagent`. Không có `engines`, không có `exports`. `ApiClient.isFileParam` dùng `require('fs')` có kiểm `typeof require` → trong ESM nhánh này bị bỏ qua (chỉ ảnh hưởng upload file, ngoài phạm vi read-only). Phép thử nạp gói bằng `await import()` từ CommonJS gọi tới mock server cục bộ **không được chạy**: quy tắc an toàn của phiên tự động chặn việc thực thi mã gói bên thứ ba. Phiên này cũng chỉ có Node 22, không có Node 20. |

## 2. Nhận định kỹ thuật (VERAN)

1. **Gói đúng là bản đã phát hành trên npm.** Metadata trông chính thức và maintainer dùng email miền `tiktok.com`, nhưng đó chỉ là **tín hiệu**, không phải provenance mật mã. Thiếu provenance và chữ ký chưa xác minh được, nên chưa chứng minh được tarball khớp mã nguồn GitHub hay do TikTok phát hành.
2. **License là rủi ro chặn**: metadata npm ghi Unlicense, mã trong tarball ghi MIT nhưng không kèm file, còn upstream `main` hiện có `LICENSE.md` MIT (xem S4). Chưa nối được bản npm 1.1.3 với một ref upstream cụ thể. Đây không phải việc kỹ thuật tự quyết được.
3. **Gánh nặng dependency lớn so với nhu cầu**: lát read-only cần ~10 endpoint GET; gói kéo 112 gói, có `superagent` 5 deprecated và 3 cảnh báo audit không có bản sửa, phần lớn do `@babel/cli` khai báo sai chỗ.
4. **Mã SDK là mã sinh tự động (Swagger Codegen) và dễ đọc**: dùng làm tài liệu tham chiếu cho path, tham số và header (`Access-Token`) rất tốt, kể cả khi không cài.

**Nghiêng về phương án (b)** – gọi HTTP trực tiếp cho allowlist ~10 endpoint read-only, dùng mã SDK 1.1.3 làm tham chiếu đặc tả, không thêm dependency. Lý do: tránh rủi ro license và cây dependency deprecated, khớp CommonJS/Node 20 sẵn có, allowlist trong code dễ kiểm hơn một client có 244 method API (gồm cả method ghi/xoá). REUSE-FIRST (#37) vẫn được giữ ở mức *tái dùng đặc tả và mẫu mã* của SDK chính thức. Nếu Founder ưu tiên (a), điều kiện tối thiểu: (i) xác nhận license bằng văn bản từ TikTok hoặc từ file LICENSE trong repo GitHub chính thức, (ii) chạy spike import trên Node 20 bằng mock server trong môi trường được phép thực thi, (iii) chấp nhận các cảnh báo audit S6 hoặc dùng `overrides`.

## 3. Việc còn mở

- [ ] S2: chạy `npm audit signatures` ở môi trường có truy cập sigstore.
- [ ] S3/S4: xác định tag/commit upstream tương ứng npm 1.1.3, đối chiếu nội dung `js_sdk/` với tarball, và xác nhận `LICENSE.md` có ở ref đó (đã biết: `main` có `LICENSE.md` MIT, reviewer kiểm 2026-12-19). Cần phiên/người đọc được repo upstream.
- [ ] S1/S5/S6/S7: các con số (sha1, 112 gói, 4 deprecated, 3 moderate) do VERAN chạy ngày 2026-12-11; reviewer 2026-12-19 **chưa tái lập độc lập**. Nên có một người chạy lại theo mục "Cách tái lập".
- [ ] S10: spike `await import()` từ CommonJS trên Node 20 với mock server (chỉ khi chọn (a); cần cho phép thực thi mã gói trong sandbox).
- [ ] Founder chọn (a)/(b)/(c) qua Issue [DECISION] sau khi đọc tài liệu này và PR #40.

## Cách tái lập (ngoài repo, không credential)

```sh
mkdir -p /tmp/sdkcheck/pack /tmp/sdkcheck/inst
cd /tmp/sdkcheck/pack && npm pack tiktok-business-api-sdk-official@1.1.3 && sha1sum *.tgz && tar xzf *.tgz
npm view tiktok-business-api-sdk-official@1.1.3 license type dist.shasum dist.signatures dist.attestations dependencies maintainers
cd /tmp/sdkcheck/inst && npm init -y && npm install --ignore-scripts tiktok-business-api-sdk-official@1.1.3 && npm audit && npm ls --all
grep -c '"deprecated"' package-lock.json
```
