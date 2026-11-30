# Câu lệnh tạo element bằng AI: mẫu "Hoa rum dập nổi"

Dùng Adobe Firefly (Text to Image) hoặc Gemini. Câu lệnh viết bằng tiếng Anh vì cho kết quả ổn định hơn.

**Phong cách chung** (đã gắn sẵn vào từng câu): giấy trắng ngà, hoa rum (calla lily) điêu khắc nổi cùng màu giấy, ánh sáng mềm từ trên bên trái, không chữ.

- Ảnh nền: tỉ lệ 9:16 (dọc).
- Element cần cắt nền: tạo trên nền trơn một màu tương phản, để cắt sạch.

Tạo mỗi câu 4 ảnh. Chọn ảnh khớp bố cục video nhất (xem `phan-tich.md`).

## Ảnh nền (9:16)

**1. Bìa: khung vòm** → `bg-cover`

```
Elegant wedding invitation background, white-on-white embossed paper relief sculpture, ivory cream paper texture. A tall arched frame made of two thin raised molding lines with rounded top, running around the whole page. Lush sculpted white calla lilies with visible spadix, curled petal lips, long leaves, lily of the valley sprigs and small berries clustered in the top-left corner and the bottom-right corner, slim leafy vines following the arch. Soft diffused light from the top left, soft shadows, highly detailed bas-relief, monochrome white. Large empty clean space in the center for text. No text, no letters, no gold. Vertical 9:16.
```

**2. Địa điểm: khung chữ nhật đôi** → `bg-venue`

```
Wedding invitation background, white embossed paper relief, ivory paper texture. A thin double rectangular raised border inset from the page edges. Large sculpted white calla lily cluster with leaves and lily of the valley in the top-left corner reaching down the left side, a matching cluster in the bottom-right corner, a delicate leafy vine with hanging bell flowers along the top edge. Soft light from top left, soft shadows, detailed bas-relief, monochrome. Center and right side empty for text. No text, no gold. Vertical 9:16.
```

**3. Bó hoa mép dưới** (dùng ở 5 cảnh) → `bg-bottom`

```
Wedding invitation background, white embossed paper relief, ivory paper texture. Only along the bottom 40% of the page: a symmetrical bouquet of three sculpted white calla lilies with visible spadix, broad leaves, upright lily of the valley bud sprigs on both sides, small leaves reaching up the left and right edges. The upper 60% of the page is plain empty ivory paper. Soft light from top left, soft shadows, detailed bas-relief, monochrome. No text, no gold. Vertical 9:16.
```

**4. Hồi âm: vòng hoa bầu dục** → `bg-rsvp`

```
Wedding invitation background, white embossed paper relief, ivory paper texture. A large oval wreath frame made of two thin raised lines and slim leafy vines with hanging lily of the valley bells. Sculpted white calla lilies with leaves clustered at the top-right and bottom-left of the oval. Empty clean center for text. Soft light from top left, soft shadows, detailed bas-relief, monochrome. No text, no gold. Vertical 9:16.
```

**5. Thân phong bì** (không có nắp; nắp vẽ bằng CSS để mở được) → `bg-env`

```
Front of a luxury ivory cream paper envelope seen flat from above, fine cotton paper texture, filling the whole frame. Two small delicate embossed white calla lily sprigs with tiny berries in the bottom-left and bottom-right corners, very low relief like letterpress blind embossing. The rest is plain. Soft even light. No flap, no seal, no ribbon, no text. Vertical 9:16.
```

## Element cắt nền (1:1)

**6. Dấu sáp** → `seal` (nền đen, cắt bằng màu)

```
Single round ivory white wax seal seen straight from above, slightly irregular melted edge, raised rim, a pressed leafy sprig emblem in the center, soft studio light from top left, realistic, centered, isolated on a pure solid black background. Square 1:1.
```

**7–10. Tranh nét vàng** (nền trắng tinh, cắt theo độ trắng)

```
Gold metallic line art illustration of a classical neoclassical wedding venue pavilion with arched windows, central arched doors with pediment, columns, tall cypress trees on both sides, potted topiary and front steps, shiny polished gold foil with bevel highlights, elegant thin-to-medium lines, isolated on a pure white background. Horizontal 2:1.
```

```
Gold metallic line art illustration of a wedding dress and a tuxedo hanging on hangers under a classical arch with two columns, shiny polished gold foil with bevel highlights, elegant lines, isolated on a pure white background. Square 1:1.
```

```
Gold metallic line art illustration of three stacked gift boxes tied with satin ribbon bows (a tall box in the middle, a cube on the left, a round box on the right), shiny polished gold foil with bevel highlights, elegant lines, isolated on a pure white background. Horizontal 3:2.
```

```
Gold metallic line art icon of an open envelope with a card showing the word RSVP and a small fleur-de-lis ornament, shiny polished gold foil with bevel highlights, elegant lines, isolated on a pure white background. Square 1:1.
```

## Giữ nguyên bằng code
- **Nơ voan:** ruy băng phải tuột ra và rơi theo từng bước nên giữ bản SVG đang có.
- **Chữ lồng, chữ, mã QR:** tạo bằng code vì có dữ liệu riêng của từng đám cưới.

## Đã tạo (2026-12-01)
| File trong `calla/ai/` | Công cụ | Dùng cho |
|---|---|---|
| `ff-cover.png` | Adobe Firefly Image 5 | nền bìa (khung vòm) |
| `ff-venue.png` | Adobe Firefly Image 5 | nền Địa điểm |
| `ff-bottom.png` | Adobe Firefly Image 5 | bó hoa mép dưới |
| `gm-rsvp.png` | Gemini (lần 2, full-bleed) | vòng hoa Hồi âm |
| `gm-env.png` | Gemini | thân phong bì |
| `gm-seal.png` | Gemini | dấu sáp |
| `gm-venue-art.png`, `gm-dress-art.png`, `gm-gifts-art.png`, `gm-rsvp-art.png` | Gemini | tranh nét vàng |

- Firefly gói miễn phí chỉ được khoảng 3 ảnh mỗi ngày; Gemini không hết lượt trong lần này.
- Ảnh Gemini có ngôi sao mờ ở góc dưới phải; `prep_ai.py` (scratchpad) che bằng mảng giấy bên cạnh hoặc tô nền trước khi cắt.
- Xử lý: chỉnh màu giấy về đúng màu giấy trong video, cắt nền trắng của tranh vàng (tách độ trắng thành độ trong), cắt nền đen của dấu sáp, xuất WebP vào `preview/hoa-rum/`.
- Bản dùng hoa vẽ bằng code vẫn giữ ở `calla/relief/` để tham khảo.
