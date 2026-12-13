/* ============================================================
   BẢN ĐỒ CHINH PHỤC TỪ VỰNG — Thích Tiếng Trung 3.0 (2026-12-11)
   Anh Huy giao: bỏ cách học flashcard nhàm chán, tạo cuộc
   chinh phục mới chạy như game — bản đồ đường mòn uốn lượn,
   cột mốc khóa/mở, sao, học bài rồi đấu quái trắc nghiệm
   4 đáp án (HP quái, tim, đồng hồ, EXP), cổng boss cuối vùng,
   thách đấu tính giờ, bảng xếp hạng.
   Mượn nguyên lý, không sao chép hình ảnh/tên của game tham
   khảo; thế giới riêng với Bé Rái Cá dẫn đường.

   Luật dữ liệu (không phá tiến độ cũ):
   - 1 cột mốc = 16 từ liên tiếp đúng thứ tự kho chính
     OTTER2_HSK_ALL_DATA (thứ tự là khóa tiến độ, cấm xáo).
   - Khóa/mở cột mốc suy từ index của entry lộ trình hiện có
     (ttc_vocab_path_v1__u_<uid> + đồng bộ hsk_path:<cấp>).
   - Sao/điểm lưu khóa mới ttc_vocab_game_v1__u_<uid>, đồng bộ
     user_sync hsk_game:<cấp>, hợp nhất xung đột bằng max.
   - CHỐNG CÀY EXP: EXP (+10 đúng / −5 sai, sàn 0) và ghi SRS
     chỉ tính MỘT lần cho mỗi từ ở lần đầu chinh phục cột mốc
     (kể cả khi thua rồi đấu lại, từ đã tính EXP không tính nữa).
     Chơi lại cột mốc đã qua, thách đấu: không EXP, không SRS,
     chỉ cải thiện sao/điểm. Điểm xếp hạng dùng bảng thành tích
     hiện có; điểm game cá nhân chưa xếp hạng server (giai đoạn
     sau mới có bảng chống forge phía máy chủ).
   ============================================================ */
(function () {
  "use strict";
  if (window.__TTC_GAME_MAP_V1__) return;
  window.__TTC_GAME_MAP_V1__ = true;

  var NODE_SIZE = 16;
  var REGION_NODES = 10;
  var BOSS_QUESTIONS = 20;
  var MASCOT = "assets/index2/mascot/poses/otter-wave.jpg";
  var MASCOT_CHEER = "assets/index2/mascot/poses/otter-cheer.jpg";

  /* ============================================================
     NÂNG CẤP 2026-12-12 (Anh Huy): mỗi cấp HSK là một HÀNH TRÌNH
     riêng với bộ tên vùng HOÀN TOÀN khác nhau (9 cấp × 12 vùng,
     không trùng tên), leo càng cao tên càng hoành tráng, quái
     càng TO và VIP: cấp bậc Thường -> Tinh Anh -> Vương Giả ->
     Hoàng Kim -> Huyền Thoại -> Thần Thoại, hào quang/vương miện
     tăng dần, boss to và VIP hơn quái thường cùng vùng, trong
     vùng quái tiến hóa dần theo cột mốc. Mượn nguyên tắc game
     phiêu lưu (Ninja School...), tên/hình là thế giới riêng.
     Chỉ đổi trình bày: cơ chế học/khóa mở/EXP/SRS giữ nguyên.

     NÂNG CẤP 2026-12-12 đêm (Anh Huy): quái trong trận BIẾT CỬ
     ĐỘNG (idle theo loài: bay/bơi/nhảy/bò/thở, bóng đổ co giãn)
     và PHÓNG VŨ KHÍ khi học viên trả lời sai/hết giờ (vũ khí theo
     loài: sâu phun lá, cua phun bong bóng nước, rồng phun lửa,
     ma vương phóng cầu lửa tím...; bậc cao/boss đòn hoành tráng
     hơn, rung màn hình nhẹ). Đúng: chém trúng, quái giật lùi +
     số sát thương bay lên; thắng: quái ngã xuống trước màn sao.
     Hiệu ứng ngắn ~0,6-1s, không chặn câu tiếp theo; tôn trọng
     prefers-reduced-motion. Cơ chế học/điểm/EXP/SRS giữ nguyên.

     NÂNG CẤP 2026-12-12 sáng (Anh Huy góp ý trải nghiệm): đấu
     xong 1 cột mốc có nút chính "▶ Cột mốc tiếp theo" đi thẳng
     vào học mốc kế (không quay ra bản đồ bấm lại); mốc kế là
     Cổng Boss thì nút "👑 Thách đấu Boss" vào đúng trận boss;
     hết cấp thì chúc mừng hoàn thành; mốc kế khóa Premium thì
     bấm vào hiện cổng Premium như trên bản đồ; thua có nút
     "🔁 Đấu lại". Cơ chế học/điểm/EXP/SRS/sao giữ nguyên.
     ============================================================ */
  var SKIES = [
    "linear-gradient(180deg,#7DD3FC 0%,#BAE6FD 30%,#86EFAC 78%,#4ADE80 100%)",
    "linear-gradient(180deg,#5EEAD4 0%,#99F6E4 34%,#6EE7B7 80%,#34D399 100%)",
    "linear-gradient(180deg,#FBCFE8 0%,#FCE7F3 36%,#FDE68A 82%,#FCD34D 100%)",
    "linear-gradient(180deg,#93C5FD 0%,#BFDBFE 34%,#7DD3FC 78%,#38BDF8 100%)",
    "linear-gradient(180deg,#CBD5E1 0%,#E2E8F0 32%,#FDBA74 80%,#FB923C 100%)",
    "linear-gradient(180deg,#FDE68A 0%,#FEF3C7 36%,#FCD34D 80%,#F59E0B 100%)",
    "linear-gradient(180deg,#67E8F9 0%,#A5F3FC 34%,#6EE7B7 82%,#34D399 100%)",
    "linear-gradient(180deg,#BAE6FD 0%,#E0F2FE 38%,#F1F5F9 82%,#E2E8F0 100%)",
    "linear-gradient(180deg,#A7F3D0 0%,#D1FAE5 34%,#BEF264 82%,#84CC16 100%)",
    "linear-gradient(180deg,#4C1D95 0%,#6D28D9 38%,#7C3AED 78%,#5B21B6 100%)",
    "linear-gradient(180deg,#FDA4AF 0%,#FECDD3 36%,#FDE68A 84%,#FBBF24 100%)",
    "linear-gradient(180deg,#312E81 0%,#4338CA 40%,#7C3AED 80%,#DB2777 115%)"
  ];
  var DECOS = [
    ["🌳", "🌸", "🦋", "🌼", "🍄"], ["🎋", "🌲", "🍄", "🦜", "🌿"],
    ["🌷", "🌻", "🌸", "🐝", "🌺"], ["🐟", "⛵", "🌊", "🦆", "🪷"],
    ["⛰️", "🌲", "🪨", "🦅", "☁️"], ["🌵", "☀️", "🐪", "🏜️", "🦎"],
    ["🐚", "🌴", "⭐", "🦩", "🌊"], ["⛄", "🌲", "❄️", "🦌", "🏔️"],
    ["🌾", "🐎", "🍃", "🌻", "🦋"], ["💎", "🔮", "🦇", "✨", "🕯️"],
    ["🍑", "🌸", "🐵", "🏮", "🌳"], ["🏮", "🎆", "🏯", "✨", "🌙"]
  ];
  /* Nền trận đấu đổi theo vùng: càng cao càng tối/huyền bí/VIP */
  var BATTLES = [
    "linear-gradient(180deg,#14532D 0%,#166534 48%,#052E16 100%)",
    "linear-gradient(180deg,#134E4A 0%,#0F766E 48%,#042F2E 100%)",
    "linear-gradient(180deg,#831843 0%,#9D174D 48%,#500724 100%)",
    "linear-gradient(180deg,#0C4A6E 0%,#0369A1 48%,#082F49 100%)",
    "linear-gradient(180deg,#44403C 0%,#78716C 48%,#1C1917 100%)",
    "linear-gradient(180deg,#713F12 0%,#A16207 48%,#422006 100%)",
    "linear-gradient(180deg,#164E63 0%,#0E7490 48%,#083344 100%)",
    "linear-gradient(180deg,#1E3A8A 0%,#2563EB 48%,#172554 100%)",
    "linear-gradient(180deg,#365314 0%,#4D7C0F 48%,#1A2E05 100%)",
    "linear-gradient(180deg,#2E1065 0%,#5B21B6 48%,#170A33 100%)",
    "linear-gradient(180deg,#7F1D1D 0%,#B91C1C 48%,#450A0A 100%)",
    "linear-gradient(180deg,#1E1B4B 0%,#6D28D9 52%,#0B0620 100%)"
  ];
  /* Cấp bậc quái theo độ cao vùng (2 vùng một bậc) */
  var TIERS = [
    { name: "Thường", chip: "🌱", glow: "rgba(148,163,184,.55)" },
    { name: "Tinh Anh", chip: "⚔️", glow: "rgba(52,211,153,.75)" },
    { name: "Vương Giả", chip: "🛡️", glow: "rgba(56,189,248,.85)" },
    { name: "Hoàng Kim", chip: "👑", glow: "rgba(251,191,36,.95)" },
    { name: "Huyền Thoại", chip: "🔮", glow: "rgba(192,132,252,1)" },
    { name: "Thần Thoại", chip: "🌟", glow: "rgba(244,114,182,1)" }
  ];
  var TAUNTS = [
    "Ta gặm hết chữ của ngươi đây!", "Mắt ta tinh lắm, sai một chữ là biết ngay!",
    "Chăm chỉ như ta mới qua được vùng đất này!", "Kẹp! Chữ nào lơ đễnh là ta giữ mất!",
    "Từ trên cao ta nhìn thấy mọi lỗi sai!", "Nóng thế này mà còn nhớ chữ không, hử?",
    "Nhiều tay giữ nhiều chữ, ngươi giữ nổi không?", "Gió lạnh thế này, đầu óc có đóng băng không?",
    "Ta lanh lắm đấy, đáp án nhiễu toàn bẫy thôi!", "Trong bóng tối, chỉ người thuộc bài mới thấy đường!",
    "Muốn đi tiếp thì trả lời cho đúng vào!", "Qua được ta mới xứng danh nhà chinh phục!",
    "Học viên bao đời đều dừng chân trước ta!", "Chữ Hán trong tay ta biến hóa khôn lường!",
    "Đừng tưởng leo cao là dễ, ta chờ ngươi lâu rồi!", "Một câu sai thôi là tim ngươi rung lên đấy!",
    "Danh hiệu của ta không phải để trưng đâu!", "Hãy cho ta thấy bản lĩnh của nhà chinh phục HSK!"
  ];
  /* Mỗi cấp một hành trình: [tên vùng, biểu tượng, quái, tên quái] */
  var JOURNEYS = [
    { journey: "Khởi Hành Bên Làng Quê", regions: [
      ["Đồng Cỏ Khởi Hành", "🌿", "🐛", "Sâu Chữ Nhỏ"], ["Bờ Ao Sen Nhỏ", "🪷", "🐸", "Ếch Ao Sen"],
      ["Ngõ Tre Đầu Làng", "🎋", "🐦", "Chim Sẻ Đầu Ngõ"], ["Chợ Phiên Sáng Sớm", "🧺", "🐱", "Mèo Chợ Phiên"],
      ["Đồi Hoa Giấy", "🌸", "🦋", "Bướm Hoa Giấy"], ["Sông Nhỏ Qua Làng", "🏞️", "🐢", "Rùa Sông Nhỏ"],
      ["Rừng Cọ Xanh", "🌴", "🐵", "Khỉ Rừng Cọ"], ["Tháp Chuông Cổ", "🔔", "🦉", "Cú Tháp Chuông"],
      ["Hồ Gương Trong", "🪞", "🐟", "Cá Chép Hồ Gương"], ["Núi Mây Trắng", "⛰️", "🐐", "Dê Núi Mây"],
      ["Vườn Trăng Khuyết", "🌙", "🐰", "Thỏ Vườn Trăng"], ["Cổng Thành Bình Minh", "🌅", "🐲", "Rồng Nhỏ Bình Minh"]] },
    { journey: "Dạo Phố Hoa Đăng", regions: [
      ["Ngõ Đèn Lồng Đỏ", "🏮", "🐭", "Chuột Đèn Lồng"], ["Phố Bánh Ngọt", "🍰", "🦔", "Nhím Bánh Ngọt"],
      ["Cầu Đá Cong", "🌉", "🦆", "Vịt Cầu Đá"], ["Vườn Thượng Uyển", "🌺", "🦚", "Công Thượng Uyển"],
      ["Bến Thuyền Hoa", "⛵", "🦢", "Thiên Nga Bến Hoa"], ["Thư Viện Gác Chuông", "📚", "🦇", "Dơi Gác Sách"],
      ["Phố Tranh Thủy Mặc", "🎨", "🦊", "Cáo Thủy Mặc"], ["Đồi Gió Mùa", "🍃", "🐎", "Ngựa Gió Mùa"],
      ["Hồ Sen Tịnh Tâm", "🛶", "🐠", "Cá Vàng Tịnh Tâm"], ["Tháp Đồng Hồ", "🕰️", "🐻", "Gấu Đồng Hồ"],
      ["Khu Phố Đêm Sao", "🌃", "🦝", "Gấu Mèo Phố Đêm"], ["Cổng Ngọc Lưu Ly", "💎", "🦄", "Kỳ Lân Lưu Ly"]] },
    { journey: "Vượt Sông Qua Biển", regions: [
      ["Bãi Cát Trắng", "🏖️", "🦀", "Cua Cát Trắng"], ["Rạn San Hô Hồng", "🪸", "🐙", "Bạch Tuộc San Hô"],
      ["Đảo Dừa Nghiêng", "🥥", "🦜", "Vẹt Đảo Dừa"], ["Vịnh Ngọc Trai", "🦪", "🦑", "Mực Ngọc Trai"],
      ["Hang Sóng Vỗ", "🌊", "🦐", "Tôm Sóng Vỗ"], ["Tháp Hải Đăng", "🗼", "🦅", "Hải Âu Hải Đăng"],
      ["Biển Sâu Tĩnh Lặng", "🌌", "🐳", "Cá Voi Biển Sâu"], ["Đảo Núi Lửa", "🌋", "🦎", "Thằn Lằn Núi Lửa"],
      ["Rừng Ngập Mặn", "🌳", "🐊", "Cá Sấu Ngập Mặn"], ["Quần Đảo Gió Xoáy", "🌀", "🦈", "Cá Mập Gió Xoáy"],
      ["Cung Điện Dưới Biển", "🏰", "🦞", "Tôm Hùm Cung Điện"], ["Cổng Rồng Biển Đông", "🐉", "🐉", "Hải Long Vương"]] },
    { journey: "Lên Núi Săn Mây", regions: [
      ["Chân Núi Sương Mờ", "🌫️", "🐗", "Heo Rừng Sương Mờ"], ["Đường Mòn Đá Xám", "🪨", "🐺", "Sói Đường Mòn"],
      ["Rừng Thông Reo", "🌲", "🦌", "Hươu Rừng Thông"], ["Thác Bạc Chín Tầng", "💦", "🦅", "Ưng Thác Bạc"],
      ["Hang Gió Hú", "🕳️", "🦇", "Dơi Hang Gió"], ["Đỉnh Mây Ngũ Sắc", "☁️", "🐐", "Sơn Dương Ngũ Sắc"],
      ["Hồ Trên Núi", "🏔️", "🦩", "Hạc Hồ Núi"], ["Vách Đá Cheo Leo", "🧗", "🐆", "Báo Vách Đá"],
      ["Thung Lũng Sấm", "⚡", "🦁", "Sư Tử Sấm Vang"], ["Đèo Mây Lạnh", "❄️", "🐻‍❄️", "Gấu Tuyết Đèo Lạnh"],
      ["Đỉnh Tuyết Vĩnh Cửu", "🗻", "🐯", "Hổ Tuyết Vĩnh Cửu"], ["Cổng Trời Vân Tiêu", "🌤️", "🐉", "Vân Long Gác Cổng"]] },
    { journey: "Sa Mạc Và Ốc Đảo", regions: [
      ["Cồn Cát Đầu Tiên", "🏜️", "🦂", "Bọ Cạp Cồn Cát"], ["Ốc Đảo Xanh", "🌴", "🐪", "Lạc Đà Ốc Đảo"],
      ["Thành Cổ Cát Vàng", "🏺", "🦎", "Tắc Kè Thành Cổ"], ["Hẻm Núi Đỏ", "🧱", "🦊", "Cáo Hẻm Đỏ"],
      ["Hồ Muối Trắng", "🧂", "🦩", "Hồng Hạc Hồ Muối"], ["Chợ Lều Du Mục", "⛺", "🐏", "Cừu Du Mục"],
      ["Thung Lũng Xương Rồng", "🌵", "🐍", "Rắn Xương Rồng"], ["Đền Mặt Trời", "☀️", "🦁", "Sư Tử Mặt Trời"],
      ["Bão Cát Cuồn Cuộn", "🌪️", "🦅", "Ưng Bão Cát"], ["Kim Tự Tháp Cổ", "🔺", "🐈‍⬛", "Mèo Đen Kim Tự Tháp"],
      ["Vườn Chà Là Hoàng Gia", "🌴", "🦚", "Công Chà Là"], ["Cổng Vàng Sa Mạc", "👑", "🐲", "Rồng Cát Hoàng Kim"]] },
    { journey: "Rừng Sâu Bí Ẩn", regions: [
      ["Bìa Rừng Rêu Phong", "🌿", "🐌", "Ốc Sên Rêu Phong"], ["Suối Trong Rừng Sâu", "💧", "🦦", "Rái Cá Suối Trong"],
      ["Cây Cổ Thụ Ngàn Năm", "🌳", "🦉", "Cú Cổ Thụ"], ["Đầm Lầy Sương Khói", "🌫️", "🦎", "Kỳ Đà Đầm Lầy"],
      ["Hang Đom Đóm", "✨", "🪲", "Bọ Đom Đóm"], ["Thung Lũng Nấm Lạ", "🍄", "🦋", "Bướm Nấm Lạ"],
      ["Rừng Tre Ngàn Đốt", "🎋", "🐼", "Gấu Trúc Ngàn Đốt"], ["Thác Rừng Nguyên Sinh", "🌊", "🐆", "Báo Rừng Nguyên Sinh"],
      ["Đỉnh Cây Chạm Mây", "🌲", "🦜", "Vẹt Chạm Mây"], ["Đền Rừng Cổ Kính", "🛕", "🐍", "Mãng Xà Đền Rừng"],
      ["Hồ Đêm Phát Sáng", "🌌", "🦩", "Hạc Đêm Phát Sáng"], ["Trái Tim Rừng Già", "💚", "🦌", "Thần Hươu Rừng Già"]] },
    { journey: "Xuống Lòng Đất Sâu", regions: [
      ["Cửa Hang Gió Lạnh", "🕳️", "🦇", "Dơi Cửa Hang"], ["Sông Ngầm Đen", "🖤", "🐟", "Cá Sông Ngầm"],
      ["Rừng Thạch Nhũ", "🪨", "🦂", "Bọ Cạp Thạch Nhũ"], ["Hồ Pha Lê Tím", "💎", "🦎", "Kỳ Nhông Pha Lê"],
      ["Điện Ngọc Lục Bảo", "💚", "🐍", "Rắn Ngọc Lục Bảo"], ["Mỏ Vàng Bỏ Hoang", "⛏️", "🐀", "Chuột Mỏ Vàng"],
      ["Hang Lửa Địa Tâm", "🔥", "🦖", "Khủng Long Địa Tâm"], ["Thành Phố Dưới Lòng Đất", "🏙️", "👹", "Quỷ Thành Phố Ngầm"],
      ["Vườn Nấm Phát Quang", "🍄", "👻", "Ma Nấm Phát Quang"], ["Cầu Vực Thẳm", "🌉", "🕷️", "Nhện Vực Thẳm"],
      ["Điện Băng Vĩnh Cửu", "🧊", "🐺", "Sói Băng Vĩnh Cửu"], ["Ngai Vàng Địa Tâm", "👑", "👺", "Ma Vương Địa Tâm"]] },
    { journey: "Bay Lên Cửu Trùng", regions: [
      ["Sân Mây Đầu Tiên", "☁️", "🕊️", "Bồ Câu Sân Mây"], ["Đảo Bay Hoa Đào", "🌸", "🦩", "Hạc Hoa Đào"],
      ["Cung Gió Lớn", "🌬️", "🦅", "Ưng Cung Gió"], ["Thang Mây Chín Bậc", "🪜", "🐎", "Thiên Mã Thang Mây"],
      ["Vườn Sao Băng", "🌠", "🦉", "Cú Sao Băng"], ["Điện Sấm Sét", "⚡", "🦁", "Sư Tử Sấm Sét"],
      ["Hồ Ngân Hà", "🌌", "🦢", "Thiên Nga Ngân Hà"], ["Tháp Chạm Trời", "🗼", "🐉", "Rồng Tháp Trời"],
      ["Cung Trăng Quảng Hàn", "🌕", "🐰", "Thỏ Quảng Hàn"], ["Điện Mặt Trời Chói Lọi", "☀️", "🦚", "Khổng Tước Mặt Trời"],
      ["Cổng Thiên Môn", "⛩️", "🦄", "Kỳ Lân Thiên Môn"], ["Đỉnh Cửu Trùng Thiên", "🏯", "🐲", "Cửu Trùng Long Đế"]] },
    { journey: "Chinh Phục Vũ Trụ Chữ", regions: [
      ["Bến Sao Khởi Hành", "🚀", "👾", "Quái Sao Khởi Hành"], ["Vành Đai Tiểu Hành Tinh", "🪐", "🤖", "Rô Bốt Vành Đai"],
      ["Trạm Gác Mặt Trăng", "🌙", "👽", "Vệ Binh Mặt Trăng"], ["Tinh Vân Màu Tím", "🔮", "🛸", "Phi Thuyền Tinh Vân"],
      ["Hành Tinh Băng Giá", "🧊", "🐉", "Băng Long Hành Tinh"], ["Hành Tinh Lửa Đỏ", "🔥", "🦕", "Hỏa Long Hành Tinh"],
      ["Lỗ Đen Bí Ẩn", "🕳️", "💀", "Tử Thần Lỗ Đen"], ["Thiên Hà Xoắn Ốc", "🌀", "👹", "Quỷ Thiên Hà"],
      ["Cung Điện Ngân Hà", "🏰", "🦄", "Kỳ Lân Ngân Hà"], ["Ngai Sao Bắc Đẩu", "⭐", "🐉", "Bắc Đẩu Long Vương"],
      ["Cổng Vũ Trụ Vô Tận", "🌌", "👺", "Ma Đế Vũ Trụ"], ["Đỉnh Phong Thần Chữ Hán", "🏆", "🐲", "Thần Long Chữ Hán"]] }
  ];

  /* ---------------- tiện ích ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j;
      if (window.crypto && crypto.getRandomValues) {
        var buf = new Uint32Array(1); crypto.getRandomValues(buf);
        j = buf[0] % (i + 1);
      } else j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  var lastRightPos = [];
  function shuffleOptions(word, ds, field) {
    var opts = shuffle([word].concat(ds));
    var pos = opts.indexOf(word);
    /* tránh đáp án đúng lặp cùng một vị trí liên tục (khách chê xếp A B C D nhàm chán) */
    var tries = 0;
    while (lastRightPos.length >= 2 && lastRightPos[lastRightPos.length - 1] === pos && lastRightPos[lastRightPos.length - 2] === pos && tries < 6) {
      opts = shuffle(opts); pos = opts.indexOf(word); tries++;
    }
    lastRightPos.push(pos);
    if (lastRightPos.length > 4) lastRightPos.shift();
    return opts.map(function (w) { return { word: w, text: w[field], right: w === word }; });
  }
  function uid() {
    var u = window.currentUser || (window.otter2Account && window.otter2Account.user) || null;
    return u && u.id ? String(u.id) : null;
  }
  function vnToday() {
    try {
      var v = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    } catch (e) {}
    return new Date().toISOString().slice(0, 10);
  }
  function speakZh(text) {
    if (!text) return;
    if (typeof window.say === "function") { try { window.say(text); return; } catch (e) {} }
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN"; u.rate = 0.8;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e2) {}
  }
  function sfxMuted() {
    try { return localStorage.getItem("ttcPathSfxMuted") === "1"; } catch (e) { return false; }
  }
  var audioCtx = null;
  function beep(freq, dur, type, gain) {
    if (sfxMuted()) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.08, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }
  function sfxCorrect() { beep(880, 0.16, "sine", 0.09); setTimeout(function () { beep(1318, 0.2, "sine", 0.08); }, 90); }
  function sfxWrong() { beep(196, 0.28, "sawtooth", 0.05); }
  function sfxWin() {
    if (sfxMuted()) return;
    try {
      var a = new Audio("assets/index2/sfx/ttc-applause-v2.mp3");
      a.volume = 0.7; a.play().catch(function () {});
      /* vỗ tay cắt sẵn 2,6 giây, tắt dần sẵn trong file (Anh Huy góp ý 2026-12-13:
         trên iPhone chỉnh volume không ăn nên bản cũ kêu đủ 10 giây — cắt cứng ở file
         và dừng thẳng bằng pause cho chắc mọi máy) */
      setTimeout(function () { try { a.pause(); } catch (e) {} }, 2600);
    } catch (e) {}
    [523, 659, 784, 1046].forEach(function (f, i) {
      setTimeout(function () { beep(f, 0.24, "triangle", 0.09); }, i * 130);
    });
  }
  function toast(msg) {
    var old = $(".ttg-toast"); if (old) old.remove();
    var el = document.createElement("div");
    el.className = "ttg-toast"; el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 3400);
  }
  function confetti() {
    var wrap = document.createElement("div");
    wrap.className = "ttg-confetti";
    var colors = ["#F97316", "#F59E0B", "#22C55E", "#3B82F6", "#EC4899", "#A78BFA", "#FDE68A"];
    for (var i = 0; i < 90; i++) {
      var p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.6 + Math.random() * 1.6) + "s";
      p.style.animationDelay = (Math.random() * 0.5) + "s";
      p.style.transform = "rotate(" + Math.random() * 360 + "deg)";
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 3800);
  }

  /* ---------------- dữ liệu từ ---------------- */
  var wordsCache = {};
  function levelWords(level) {
    if (wordsCache[level]) return wordsCache[level];
    var all = (window.OTTER2_HSK_ALL_DATA && window.OTTER2_HSK_ALL_DATA.words) || [];
    var list = all.filter(function (w) { return Number(w.hsk) === level && w.h && w.m; });
    /* ngân hàng xếp theo vần pinyin nên mỗi cột mốc toàn một vần (16 câu toàn B — Anh Huy
       góp ý 2026-12-12): trộn vòng tròn theo nhóm vần đầu để mỗi cột mốc đủ mọi vần.
       Chỉ đổi thứ tự TRONG GAME; tiến độ mở khóa theo số từ đã học giữ nguyên. */
    var groups = {}, order = [];
    list.forEach(function (w) {
      var k = String(w.p || "").replace(/[^a-z]/gi, "").charAt(0).toLowerCase() || "#";
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(w);
    });
    order.sort();
    var mixed = [], more = true;
    while (more) {
      more = false;
      order.forEach(function (k) {
        if (groups[k].length) { mixed.push(groups[k].shift()); more = true; }
      });
    }
    /* chia từ vào từng cột mốc sao cho 16 câu trong một cột mốc KHÁC HẲN vần đầu nhau
       (Anh Huy chốt 2026-12-12): mỗi từ vào cột mốc chưa có vần đó và đang ít từ nhất */
    var nNodes = Math.ceil(mixed.length / NODE_SIZE);
    var buckets = [];
    for (var b = 0; b < nNodes; b++) buckets.push({ words: [], initials: {} });
    function trueInitial(w) {
      var p = String(w.p || "").toLowerCase().replace(/[^a-z]/g, "");
      var m = p.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/);
      return m ? m[1] : (p.charAt(0) || "#");
    }
    /* nhóm vần lớn xếp trước để rải đều, tránh dồn trùng vào cuối */
    var groupSize = {};
    mixed.forEach(function (w) { var k = trueInitial(w); groupSize[k] = (groupSize[k] || 0) + 1; });
    mixed = mixed.slice().sort(function (a, b2) { return groupSize[trueInitial(b2)] - groupSize[trueInitial(a)]; });
    mixed.forEach(function (w) {
      var ini = trueInitial(w);
      var best = null, bestScore = Infinity;
      buckets.forEach(function (bk) {
        if (bk.words.length >= NODE_SIZE) return;
        var sc = (bk.initials[ini] ? 1000 : 0) + bk.words.length;
        if (sc < bestScore) { bestScore = sc; best = bk; }
      });
      if (best) { best.words.push(w); best.initials[ini] = 1; }
    });
    var arranged = [];
    buckets.forEach(function (bk) { arranged = arranged.concat(bk.words); });
    wordsCache[level] = arranged;
    return arranged;
  }
  function nodeCount(level) { return Math.ceil(levelWords(level).length / NODE_SIZE); }
  function nodeRange(level, k) {
    var total = levelWords(level).length;
    return { start: k * NODE_SIZE, end: Math.min((k + 1) * NODE_SIZE, total) };
  }
  function regionOfNode(k) { return Math.floor(k / REGION_NODES); }
  function tierOfRegion(r) { return Math.min(TIERS.length - 1, Math.floor(Math.max(0, r) / 2)); }
  function regionTheme(level, r) {
    var lv = Math.min(9, Math.max(1, Number(level) || 1));
    var journey = JOURNEYS[lv - 1];
    var idx = Math.max(0, Number(r) || 0);
    var t = journey.regions[idx % journey.regions.length];
    var round = Math.floor(idx / journey.regions.length);
    var pal = (idx + lv - 1) % SKIES.length; /* bảng màu xoay theo cấp */
    return {
      level: lv, region: idx, journey: journey.journey,
      name: t[0] + (round ? " " + (round + 1) : ""), icon: t[1],
      monster: t[2], monsterName: t[3],
      sky: SKIES[pal], deco: DECOS[pal], battle: BATTLES[pal],
      taunt: TAUNTS[(lv * 5 + idx * 7) % TAUNTS.length],
      tier: tierOfRegion(idx)
    };
  }
  /* Sức mạnh trình bày của quái: vùng càng cao quái càng to + cấp
     bậc VIP hơn; trong vùng, cột mốc sau quái tiến hóa to dần;
     boss luôn to hơn và cao hơn quái thường một bậc (trần Thần
     Thoại). offset = vị trí cột mốc trong vùng (0-9), boss = 10. */
  function monsterPower(theme, offset, isBoss) {
    var r = theme.region;
    var tier = theme.tier;
    if (isBoss) tier = Math.min(TIERS.length - 1, tier + 1);
    var off = Math.max(0, Math.min(10, Number(offset) || 0));
    var size = isBoss ? 98 + r * 5 : 70 + r * 5 + off * 2;
    size = Math.min(146, size);
    var evo = "", accessory = "";
    if (isBoss) { accessory = "👑"; }
    else if (off >= 7) { evo = "Cuồng Nộ"; accessory = "🔥"; }
    else if (off >= 4) { evo = "Trưởng Thành"; accessory = "✨"; }
    return {
      tier: tier, tierName: TIERS[tier].name, tierChip: TIERS[tier].chip,
      glow: TIERS[tier].glow, size: size, evo: evo, accessory: accessory,
      bannerSize: Math.min(44, 20 + r * 2 + (isBoss ? 6 : 0)),
      bossFont: Math.min(58, 38 + r * 2)
    };
  }

  /* Vũ khí + kiểu cử động chờ theo loài quái (trình bày thuần).
     Bậc càng cao vũ khí càng to; boss phóng loạt 3 tia. */
  function monsterStyle(theme) {
    var m = theme.monster, name = theme.monsterName || "";
    var has = function (list) { return list.indexOf(m) >= 0; };
    if (has(["🐲", "🐉"]) || /Rồng|Long/.test(name))
      return { idle: "fly", weapon: "🔥", weaponName: "Phun lửa", wclass: "fire" };
    if (has(["👹", "👺", "👻", "👾", "👽", "💀", "🤖", "🛸"]) || /Ma |Quỷ|Tử Thần|Vũ Trụ/.test(name))
      return { idle: "float", weapon: "🔮", weaponName: "Cầu lửa tím", wclass: "void" };
    if (has(["🦀", "🐙", "🦑", "🦐", "🦞", "🦈", "🐳", "🐟", "🐠", "🐢", "🐊", "🦆", "🦢", "🦩", "🦦"]) || /Cua|Biển|Sông|Hồ|Ao/.test(name))
      return { idle: "swim", weapon: "🫧", weaponName: "Bong bóng nước", wclass: "water" };
    if (has(["🕷️", "🦂"]))
      return { idle: "crawl", weapon: "🕸️", weaponName: "Phun tơ độc", wclass: "web" };
    if (has(["🐛", "🦋", "🐝", "🪲", "🐌"]))
      return { idle: "crawl", weapon: "🍃", weaponName: "Phun lá sắc", wclass: "leaf" };
    if (has(["🐸", "🐰"]))
      return { idle: "hop", weapon: "💦", weaponName: "Phun nước", wclass: "water" };
    if (has(["🐦", "🦉", "🦅", "🦜", "🦚", "🕊️", "🦇"]))
      return { idle: "fly", weapon: "🪶", weaponName: "Phóng lông vũ", wclass: "feather" };
    if (has(["🐍", "🦎", "🦖", "🦕"]))
      return { idle: "crawl", weapon: "☠️", weaponName: "Phun nọc độc", wclass: "venom" };
    if (has(["🐱", "🦊", "🐺", "🐯", "🦁", "🐻", "🐻‍❄️", "🐆", "🐈‍⬛", "🦝"]))
      return { idle: "prowl", weapon: "💨", weaponName: "Vuốt gió", wclass: "claw" };
    if (has(["🐎", "🐐", "🦌", "🐗", "🐏", "🐪", "🦄"]))
      return { idle: "prowl", weapon: "🌪️", weaponName: "Lốc xoáy", wclass: "wind" };
    var byTier = [
      { weapon: "🍃", weaponName: "Phun lá sắc", wclass: "leaf" },
      { weapon: "✨", weaponName: "Tia sáng", wclass: "spark" },
      { weapon: "❄️", weaponName: "Băng giá", wclass: "ice" },
      { weapon: "⚡", weaponName: "Sấm sét", wclass: "bolt" },
      { weapon: "🔮", weaponName: "Cầu lửa tím", wclass: "void" },
      { weapon: "🌟", weaponName: "Sao băng", wclass: "star" }
    ];
    var w = byTier[Math.min(byTier.length - 1, theme.tier || 0)];
    return { idle: "breathe", weapon: w.weapon, weaponName: w.weaponName, wclass: w.wclass };
  }
  function reducedMotion() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (e) { return false; }
  }
  function sfxMonsterAttack(boss) {
    beep(boss ? 320 : 440, 0.22, "sawtooth", 0.045);
    setTimeout(function () { beep(boss ? 140 : 190, 0.3, "square", 0.04); }, 130);
  }
  function sfxImpact() { beep(120, 0.18, "square", 0.06); }

  /* ---------------- tiến độ lộ trình cũ ---------------- */
  function pathKey() { var id = uid(); return id ? "ttc_vocab_path_v1__u_" + id : "ttc_vocab_path_v1"; }
  function pathSyncKey() { var id = uid(); return id ? "ttc_vocab_path_sync_v1__u_" + id : "ttc_vocab_path_sync_v1"; }
  function loadPathStore() {
    try {
      var raw = JSON.parse(localStorage.getItem(pathKey()) || "null");
      if (raw && raw.v === 2 && raw.byLevel) return raw;
    } catch (e) {}
    return { v: 2, activeLevel: 1, byLevel: {} };
  }
  function savePathStore(store) {
    try { localStorage.setItem(pathKey(), JSON.stringify(store)); } catch (e) {}
  }
  function pathEntry(level) {
    var store = loadPathStore();
    var e = store.byLevel[String(level)] || null;
    return {
      on: !!(e && e.on),
      daily: e && Number(e.daily) > 0 ? Number(e.daily) : 15,
      index: Math.max(0, Number(e && e.index) || 0),
      xp: Math.max(0, Number(e && e.xp) || 0),
      today: (e && e.today) || "",
      todayDone: Math.max(0, Number(e && e.todayDone) || 0),
      lastDay: (e && e.lastDay) || ""
    };
  }
  function fingerprint(entry) {
    return JSON.stringify({
      on: !!entry.on, daily: Number(entry.daily) || 0, index: Number(entry.index) || 0,
      xp: Number(entry.xp) || 0, today: entry.today || "",
      todayDone: Number(entry.todayDone) || 0, lastDay: entry.lastDay || ""
    });
  }
  function writePathEntry(level, entry) {
    var store = loadPathStore();
    store.byLevel[String(level)] = entry;
    store.activeLevel = level;
    savePathStore(store);
    /* Đánh dấu dirty trong meta đồng bộ của module lộ trình cũ,
       để lần đồng bộ sau nó tự đẩy lên cloud đúng quy trình CAS. */
    try {
      var meta = JSON.parse(localStorage.getItem(pathSyncKey()) || "null") || { userId: uid(), levels: {}, conflicts: {}, notice: "" };
      if (!meta.levels) meta.levels = {};
      var slot = meta.levels[String(level)] || { baseRevision: 0, syncedFp: "" };
      slot.dirty = fingerprint(entry) !== (slot.syncedFp || "");
      meta.levels[String(level)] = slot;
      localStorage.setItem(pathSyncKey(), JSON.stringify(meta));
    } catch (e) {}
  }
  function canSync() {
    return !!(window.ttcApi && typeof window.ttcApi.query === "function" &&
      typeof window.ttcApi.getToken === "function" && window.ttcApi.getToken() && uid());
  }
  /* Đẩy entry lộ trình lên cloud theo đúng mẫu CAS của module cũ;
     xung đột thì để nguyên dirty cho module cũ hiện UI chọn bản. */
  function pushPathEntry(level) {
    if (!canSync()) return Promise.resolve();
    var entry = pathEntry(level);
    var meta = null;
    try { meta = JSON.parse(localStorage.getItem(pathSyncKey()) || "null"); } catch (e) {}
    var slot = (meta && meta.levels && meta.levels[String(level)]) || { baseRevision: 0, syncedFp: "" };
    if (fingerprint(entry) === (slot.syncedFp || "")) return Promise.resolve();
    var base = Number(slot.baseRevision) || 0;
    var syncKey = "hsk_path:" + level;
    return window.ttcApi.query({ table: "user_sync", op: "select", filters: { sync_key: syncKey }, limit: 1 })
      .then(function (rows) {
        var current = null;
        if (rows && rows.length) { try { current = JSON.parse(rows[0].data || "null"); } catch (e) {} }
        var curRev = current ? (Number(current.revision) || 0) : 0;
        if (curRev !== base) return null; /* xung đột: module cũ xử lý */
        var row = {
          hsk_level: level, is_on: !!entry.on, daily: entry.daily,
          word_index: entry.index, xp: entry.xp, today: entry.today || vnToday(),
          today_done: entry.todayDone, last_day: entry.lastDay || null, revision: base + 1
        };
        return window.ttcApi.query({ table: "user_sync", op: "upsert", rows: { sync_key: syncKey, data: JSON.stringify(row) } })
          .then(function () {
            try {
              var m = JSON.parse(localStorage.getItem(pathSyncKey()) || "null") || { userId: uid(), levels: {}, conflicts: {}, notice: "" };
              if (!m.levels) m.levels = {};
              m.levels[String(level)] = { baseRevision: base + 1, syncedFp: fingerprint(entry), dirty: false };
              localStorage.setItem(pathSyncKey(), JSON.stringify(m));
            } catch (e) {}
          });
      }).catch(function () {});
  }
  /* Kéo tiến độ cloud về nếu bản máy đang sạch (không ghi đè bản dirty) */
  function pullPathEntry(level) {
    if (!canSync()) return Promise.resolve();
    var syncKey = "hsk_path:" + level;
    return window.ttcApi.query({ table: "user_sync", op: "select", filters: { sync_key: syncKey }, limit: 1 })
      .then(function (rows) {
        if (!rows || !rows.length) return;
        var cloud = null;
        try { cloud = JSON.parse(rows[0].data || "null"); } catch (e) {}
        if (!cloud) return;
        var local = pathEntry(level);
        var meta = null;
        try { meta = JSON.parse(localStorage.getItem(pathSyncKey()) || "null"); } catch (e) {}
        var slot = (meta && meta.levels && meta.levels[String(level)]) || { baseRevision: 0, syncedFp: "" };
        var dirty = fingerprint(local) !== (slot.syncedFp || "");
        var localEmpty = !local.index && !local.xp && !local.todayDone && !local.lastDay;
        if (!dirty || localEmpty) {
          var entry = {
            on: !!cloud.is_on, daily: Number(cloud.daily) > 0 ? Number(cloud.daily) : 15,
            index: Math.max(0, Number(cloud.word_index) || 0), xp: Math.max(0, Number(cloud.xp) || 0),
            today: cloud.today || "", todayDone: Math.max(0, Number(cloud.today_done) || 0),
            lastDay: cloud.last_day || ""
          };
          var store = loadPathStore();
          store.byLevel[String(level)] = entry;
          savePathStore(store);
          try {
            var m = meta || { userId: uid(), levels: {}, conflicts: {}, notice: "" };
            if (!m.levels) m.levels = {};
            m.levels[String(level)] = { baseRevision: Number(cloud.revision) || 0, syncedFp: fingerprint(entry), dirty: false };
            localStorage.setItem(pathSyncKey(), JSON.stringify(m));
          } catch (e) {}
        }
      }).catch(function () {});
  }

  /* ---------------- dữ liệu game (sao/điểm) ---------------- */
  function gameKey() { var id = uid(); return id ? "ttc_vocab_game_v1__u_" + id : "ttc_vocab_game_v1"; }
  function loadGameStore() {
    try {
      var raw = JSON.parse(localStorage.getItem(gameKey()) || "null");
      if (raw && raw.v === 1 && raw.byLevel) return raw;
    } catch (e) {}
    return { v: 1, byLevel: {} };
  }
  function saveGameStore(store) {
    try { localStorage.setItem(gameKey(), JSON.stringify(store)); } catch (e) {}
  }
  function gameLevel(level) {
    var store = loadGameStore();
    var g = store.byLevel[String(level)];
    if (!g) g = { nodes: {}, boss: {}, challengeBest: 0, revision: 0 };
    if (!g.nodes) g.nodes = {};
    if (!g.boss) g.boss = {};
    return g;
  }
  function saveGameLevel(level, g) {
    var store = loadGameStore();
    store.byLevel[String(level)] = g;
    saveGameStore(store);
  }
  function mergeGame(a, b) {
    var out = { nodes: {}, boss: {}, challengeBest: Math.max(Number(a.challengeBest) || 0, Number(b.challengeBest) || 0), revision: Math.max(Number(a.revision) || 0, Number(b.revision) || 0) };
    ["nodes", "boss"].forEach(function (kind) {
      var keys = {};
      Object.keys(a[kind] || {}).forEach(function (k) { keys[k] = 1; });
      Object.keys(b[kind] || {}).forEach(function (k) { keys[k] = 1; });
      Object.keys(keys).forEach(function (k) {
        var x = (a[kind] || {})[k] || {}, y = (b[kind] || {})[k] || {};
        var exp = {};
        (x.expWords || []).forEach(function (p) { exp[p] = 1; });
        (y.expWords || []).forEach(function (p) { exp[p] = 1; });
        out[kind][k] = {
          stars: Math.max(Number(x.stars) || 0, Number(y.stars) || 0),
          best: Math.max(Number(x.best) || 0, Number(y.best) || 0),
          plays: Math.max(Number(x.plays) || 0, Number(y.plays) || 0),
          expWords: Object.keys(exp).map(Number),
          lastAt: Math.max(Number(x.lastAt) || 0, Number(y.lastAt) || 0)
        };
      });
    });
    return out;
  }
  function pullGameLevel(level) {
    if (!canSync()) return Promise.resolve();
    var syncKey = "hsk_game:" + level;
    return window.ttcApi.query({ table: "user_sync", op: "select", filters: { sync_key: syncKey }, limit: 1 })
      .then(function (rows) {
        if (!rows || !rows.length) return;
        var cloud = null;
        try { cloud = JSON.parse(rows[0].data || "null"); } catch (e) {}
        if (!cloud || typeof cloud !== "object") return;
        saveGameLevel(level, mergeGame(gameLevel(level), cloud));
      }).catch(function () {});
  }
  function pushGameLevel(level) {
    if (!canSync()) return Promise.resolve();
    var syncKey = "hsk_game:" + level;
    return window.ttcApi.query({ table: "user_sync", op: "select", filters: { sync_key: syncKey }, limit: 1 })
      .then(function (rows) {
        var cloud = null;
        if (rows && rows.length) { try { cloud = JSON.parse(rows[0].data || "null"); } catch (e) {} }
        var merged = cloud ? mergeGame(gameLevel(level), cloud) : gameLevel(level);
        merged.revision = (Number(merged.revision) || 0) + 1;
        saveGameLevel(level, merged);
        return window.ttcApi.query({ table: "user_sync", op: "upsert", rows: { sync_key: syncKey, data: JSON.stringify(merged) } });
      }).catch(function () {});
  }

  /* ---------------- trạng thái cột mốc ---------------- */
  function nodeState(level, k) {
    var entry = pathEntry(level);
    var g = gameLevel(level);
    var range = nodeRange(level, k);
    var rec = g.nodes[String(k)] || null;
    var stars = rec ? Number(rec.stars) || 0 : 0;
    var passed = entry.index >= range.end || stars > 0;
    var unlocked = k === 0 || entry.index >= range.start || stars > 0;
    if (!unlocked && k > 0) {
      var prev = g.nodes[String(k - 1)];
      if (prev && Number(prev.stars) > 0) unlocked = true;
    }
    /* Cổng boss cuối vùng: mốc đầu vùng sau chỉ mở khi qua boss,
       trừ học viên cũ đã đi xa hơn (index vượt qua) thì không khóa ngược. */
    if (unlocked && k > 0 && k % REGION_NODES === 0 && entry.index < range.start) {
      var bossRec = g.boss[String(regionOfNode(k) - 1)];
      if (!bossRec || !(Number(bossRec.stars) > 0)) unlocked = false;
    }
    return { range: range, rec: rec, stars: stars, passed: passed, unlocked: unlocked, index: entry.index };
  }
  function bossState(level, r) {
    var entry = pathEntry(level);
    var g = gameLevel(level);
    var firstNode = r * REGION_NODES;
    var lastNode = Math.min(firstNode + REGION_NODES, nodeCount(level)) - 1;
    if (lastNode < firstNode) return null;
    var regionEnd = nodeRange(level, lastNode).end;
    var rec = g.boss[String(r)] || null;
    var stars = rec ? Number(rec.stars) || 0 : 0;
    var unlocked = entry.index >= regionEnd || stars > 0;
    var passed = stars > 0 || entry.index > regionEnd;
    return { rec: rec, stars: stars, unlocked: unlocked, passed: passed, firstNode: firstNode, lastNode: lastNode, regionEnd: regionEnd };
  }
  function currentNode(level) {
    var total = nodeCount(level);
    for (var k = 0; k < total; k++) {
      var st = nodeState(level, k);
      if (!st.passed) return k;
    }
    return total - 1;
  }
  function totalStars(level) {
    var g = gameLevel(level), sum = 0;
    Object.keys(g.nodes).forEach(function (k) { sum += Number(g.nodes[k].stars) || 0; });
    Object.keys(g.boss).forEach(function (k) { sum += Number(g.boss[k].stars) || 0; });
    return sum;
  }
  function totalBestScore(level) {
    var g = gameLevel(level), sum = 0;
    Object.keys(g.nodes).forEach(function (k) { sum += Number(g.nodes[k].best) || 0; });
    Object.keys(g.boss).forEach(function (k) { sum += Number(g.boss[k].best) || 0; });
    return sum;
  }

  /* ---------------- khung toàn màn hình ---------------- */
  var S = {
    level: 1, premium: false, view: "map",
    learn: null, battle: null, challenge: null, timers: [],
    diff: (function () { try { return localStorage.getItem("ttc_game_diff") === "easy" ? "easy" : "hard"; } catch (e) { return "hard"; } })()
  };
  function setDiff(d) {
    S.diff = d === "easy" ? "easy" : "hard";
    try { localStorage.setItem("ttc_game_diff", S.diff); } catch (e) {}
    paintDiff();
  }
  function paintDiff() {
    var e = document.getElementById("ttgDiffEasy"), h = document.getElementById("ttgDiffHard");
    if (e) e.classList.toggle("ttg-cur", S.diff === "easy");
    if (h) h.classList.toggle("ttg-cur", S.diff === "hard");
  }
  function clearTimers() {
    S.timers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
    S.timers = [];
  }
  function overlay() {
    var ov = document.getElementById("ttgOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "ttgOverlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", "Bản đồ chinh phục từ vựng");
    ov.innerHTML =
      '<div class="ttg-hud">' +
        '<div class="ttg-hud-title">🗺️ Chinh phục từ vựng<span class="ttg-hud-sub">BẢN ĐỒ GAME HSK · THÍCH TIẾNG TRUNG 3.0</span></div>' +
        '<span class="ttg-pill" id="ttgHudLevel">HSK 1</span>' +
        '<span class="ttg-pill">⭐ <b id="ttgHudStars">0</b></span>' +
        '<span class="ttg-pill">✨ EXP <b id="ttgHudXp">0</b></span>' +
        '<span class="ttg-pill">🏅 <b id="ttgHudScore">0</b> điểm</span>' +
        '<button type="button" class="ttg-hud-btn" id="ttgHudChallenge">⏱️ Thách đấu</button>' +
        '<button type="button" class="ttg-hud-btn" id="ttgHudBoard">🏆 Xếp hạng</button>' +
        '<span class="ttg-diff-group" role="group" aria-label="Mức thi"><button type="button" class="ttg-hud-btn ttg-diff-btn" id="ttgDiffEasy">😊 Dễ</button><button type="button" class="ttg-hud-btn ttg-diff-btn" id="ttgDiffHard">🔥 Khó</button></span>' +
        '<button type="button" class="ttg-hud-btn ttg-hud-close" id="ttgHudClose">✕ Về trang chủ</button>' +
      '</div>' +
      '<div class="ttg-levelrow" id="ttgLevelRow" role="group" aria-label="Chọn cấp HSK"></div>' +
      '<div class="ttg-scroll" id="ttgScroll"></div>';
    document.body.appendChild(ov);
    $("#ttgHudClose", ov).addEventListener("click", closeGame);
    $("#ttgHudBoard", ov).addEventListener("click", function () { renderBoard(); });
    $("#ttgDiffEasy", ov).addEventListener("click", function () { setDiff("easy"); });
    $("#ttgDiffHard", ov).addEventListener("click", function () { setDiff("hard"); });
    paintDiff();
    $("#ttgHudChallenge", ov).addEventListener("click", function () { startChallenge(); });
    return ov;
  }
  function paintHud() {
    var entry = pathEntry(S.level);
    var el;
    el = document.getElementById("ttgHudLevel"); if (el) el.textContent = "HSK " + S.level;
    el = document.getElementById("ttgHudStars"); if (el) el.textContent = totalStars(S.level);
    el = document.getElementById("ttgHudXp"); if (el) el.textContent = entry.xp;
    el = document.getElementById("ttgHudScore"); if (el) el.textContent = totalBestScore(S.level).toLocaleString("vi-VN");
    var row = document.getElementById("ttgLevelRow");
    if (row) {
      var html = "";
      for (var lv = 1; lv <= 9; lv++) {
        var locked = lv >= 3 && !S.premium;
        html += '<button type="button" class="ttg-lvbtn' + (lv === S.level ? " ttg-cur" : "") + '" data-ttg-level="' + lv + '">HSK ' + lv + (locked ? ' <span class="ttg-lock">🔒</span>' : "") + "</button>";
      }
      row.innerHTML = html;
      Array.prototype.forEach.call(row.querySelectorAll("[data-ttg-level]"), function (btn) {
        btn.addEventListener("click", function () { switchLevel(Number(btn.getAttribute("data-ttg-level"))); });
      });
    }
  }
  function switchLevel(level) {
    if (level === S.level && S.view === "map") return;
    var go = function () {
      S.level = level;
      clearTimers();
      Promise.all([pullPathEntry(level), pullGameLevel(level)]).then(function () { renderMap(true); });
      renderMap(true);
    };
    if (level >= 3 && !S.premium) {
      if (typeof window.checkPremiumAccess === "function") {
        window.checkPremiumAccess(level).then(function (ok) { if (ok) { S.premium = true; go(); } });
        return;
      }
      toast("🔒 HSK " + level + " là nội dung Premium.");
      return;
    }
    go();
  }
  function closeGame() {
    clearTimers();
    var ov = document.getElementById("ttgOverlay");
    if (ov) ov.classList.remove("ttg-open");
    document.body.style.overflow = "";
    updateHomeTiles();
  }
  function openGame(level) {
    var start = function () {
      var store = loadPathStore();
      var wanted = level || Number(store.activeLevel) || 1;
      if (wanted >= 3 && !S.premium) wanted = 1;
      S.level = Math.min(9, Math.max(1, wanted));
      var ov = overlay();
      ov.classList.add("ttg-open");
      document.body.style.overflow = "hidden";
      renderMap(true);
      Promise.all([pullPathEntry(S.level), pullGameLevel(S.level)]).then(function () {
        if (ov.classList.contains("ttg-open") && S.view === "map") renderMap(false);
      });
    };
    var gate = function () {
      if (typeof window.checkPremiumAccess === "function") {
        return window.checkPremiumAccess(1);
      }
      return Promise.resolve(!!uid());
    };
    gate().then(function (ok) {
      if (!ok) return; /* khách: modal đăng nhập + lời mời đã hiện ở cổng */
      if (typeof window.hasPremiumAccess === "function") {
        window.hasPremiumAccess().then(function (p) { S.premium = !!p; start(); }).catch(function () { start(); });
      } else start();
    });
  }

  /* ---------------- bản đồ ---------------- */
  var X_PATTERN = [50, 71, 83, 71, 50, 29, 17, 29];
  function nodeX(k) { return X_PATTERN[k % X_PATTERN.length]; }
  function starsHtml(n) {
    var s = "";
    for (var i = 1; i <= 3; i++) s += i <= n ? "⭐" : "☆";
    return s;
  }
  function renderMap(scrollToCurrent) {
    S.view = "map";
    clearTimers();
    paintHud();
    var scroll = document.getElementById("ttgScroll");
    if (!scroll) return;
    var level = S.level;
    var words = levelWords(level);
    var totalNodes = nodeCount(level);
    var regions = Math.ceil(totalNodes / REGION_NODES);
    var cur = currentNode(level);
    var entry = pathEntry(level);
    var finished = entry.index >= words.length;
    /* 2026-12-11 (Anh Huy): ĐẢO NGƯỢC bản đồ — xuất phát từ PHÍA
       DƯỚI đi lên như game mẫu. DOM xếp từ trên xuống: cúp đích đến,
       vùng cao nhất ... vùng 1; trong mỗi vùng: cổng boss ở trên,
       cột mốc giảm dần, banner vùng ở đáy (cửa vào vùng). Đường mòn
       SVG nối theo thứ tự hành trình mốc đầu -> mốc cuối -> boss với
       tọa độ Y giảm dần (đi lên). Không dùng transform lật nên chữ,
       sao, nhãn đọc đúng chiều. Logic khóa/mở/sao/điểm không đổi. */
    var html = '<div class="ttg-map">';
    html += '<div class="ttg-map-end" style="background:linear-gradient(180deg,#0B2A4A,#123B63)">' +
      '<div class="ttg-trophy">🏆</div><h3>' +
      (finished ? "Bạn đã chinh phục trọn HSK " + level + "!" : "Đích đến: chinh phục trọn HSK " + level) +
      "</h3><p>🧭 Hành trình HSK " + level + ": <b>" + esc(JOURNEYS[level - 1].journey) + "</b><br>" + words.length.toLocaleString("vi-VN") + " từ · " + totalNodes + " cột mốc · ⭐ " + totalStars(level) +
      " sao · Bé Rái Cá đồng hành cùng bạn trên mọi chặng đường 🦦</p></div>";
    for (var r = regions - 1; r >= 0; r--) {
      var theme = regionTheme(level, r);
      var first = r * REGION_NODES;
      var last = Math.min(first + REGION_NODES, totalNodes) - 1;
      var boss = bossState(level, r);
      var rows = (last - first + 1) + 1; /* + hàng boss */
      var regionStars = 0, regionMax = (last - first + 1) * 3 + 3;
      var g = gameLevel(level);
      for (var kk = first; kk <= last; kk++) regionStars += Number((g.nodes[String(kk)] || {}).stars) || 0;
      regionStars += boss ? boss.stars : 0;
      html += '<section class="ttg-region" style="background:' + theme.sky + '">';
      /* trang trí vùng đất, vị trí cố định theo vùng cho ổn định */
      for (var d = 0; d < 9; d++) {
        var dx = ((r * 37 + d * 53) % 88) + 3;
        var dy = ((r * 61 + d * 137) % Math.max(1, rows * 118 - 60)) + 90;
        var ds = 26 + ((r + d * 7) % 22);
        html += '<span class="ttg-deco" style="left:' + dx + "%;top:" + dy + "px;font-size:" + ds + 'px">' + theme.deco[d % theme.deco.length] + "</span>";
      }
      /* đường mòn uốn lượn đi LÊN: mốc đầu ở đáy vùng, boss ở đỉnh vùng.
         Tọa độ Y khớp bố cục DOM: boss wrap 132px trên cùng, mỗi mốc
         118px, banner vùng ở đáy. */
      var pts = [];
      for (var k = first; k <= last; k++) pts.push([nodeX(k), 138 + (last - k) * 118 + 59]);
      pts.push([50, 72]);
      var dPath = "M " + pts[0][0] + " " + pts[0][1];
      for (var pi = 1; pi < pts.length; pi++) {
        var mx = (pts[pi - 1][0] + pts[pi][0]) / 2, my = (pts[pi - 1][1] + pts[pi][1]) / 2;
        dPath += " Q " + pts[pi - 1][0] + " " + my + " " + mx + " " + my + " T " + pts[pi][0] + " " + pts[pi][1];
      }
      var svgH = rows * 118 + 138;
      html += '<svg class="ttg-path-svg" viewBox="0 0 100 ' + svgH + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="' + dPath + '" fill="none" stroke="rgba(120,72,20,.45)" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
        '<path d="' + dPath + '" fill="none" stroke="#FEF3C7" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="1 9" vector-effect="non-scaling-stroke"/></svg>';
      /* cổng boss cuối vùng — đỉnh vùng khi đi lên */
      if (boss) {
        var bPow = monsterPower(theme, 10, true);
        var bCls = "ttg-node ttg-boss ttg-tier-" + bPow.tier + (boss.stars > 0 ? " ttg-done" : "") + (!boss.unlocked ? " ttg-locked" : "");
        html += '<div class="ttg-node-wrap" style="height:132px">' +
          '<button type="button" class="' + bCls + '" style="left:50%;font-size:' + (boss.unlocked ? bPow.bossFont : 38) + 'px" data-ttg-boss="' + r + '" aria-label="Cổng boss vùng ' + (r + 1) + '">' +
          (!boss.unlocked ? "🔒" : theme.monster) + "</button>";
        if (boss.stars > 0) html += '<div class="ttg-node-stars" style="left:50%;top:calc(50% + 44px)">' + starsHtml(boss.stars) + "</div>";
        html += '<div class="ttg-node-label" style="left:50%;top:calc(50% + ' + (boss.stars > 0 ? 62 : 46) + 'px)">👑 Cổng Boss · ' + esc(theme.monsterName) + " · " + bPow.tierChip + " " + bPow.tierName + "</div></div>";
      }
      /* cột mốc giảm dần: mốc cuối vùng ở trên, mốc đầu vùng ở đáy */
      for (var k2 = last; k2 >= first; k2--) {
        var st = nodeState(level, k2);
        var x = nodeX(k2);
        var cls = "ttg-node" + (st.passed ? " ttg-done" : "") + (!st.unlocked ? " ttg-locked" : "") + (k2 === cur && !finished ? " ttg-current" : "");
        html += '<div class="ttg-node-wrap">' +
          '<button type="button" class="' + cls + '" style="left:' + x + '%" data-ttg-node="' + k2 + '" aria-label="Cột mốc ' + (k2 + 1) + '">' +
          (!st.unlocked ? "🔒" : (st.passed && st.stars === 0 ? "✓" : String(k2 + 1))) + "</button>";
        if (st.stars > 0) html += '<div class="ttg-node-stars" style="left:' + x + '%">' + starsHtml(st.stars) + "</div>";
        else if (st.passed) html += '<div class="ttg-node-label" style="left:' + x + '%">Đã mở · đấu để lấy sao</div>';
        else if (k2 === cur && !finished) {
          var learned = Math.max(0, Math.min(NODE_SIZE, entry.index - st.range.start));
          html += '<div class="ttg-node-label" style="left:' + x + '%">' + learned + "/" + (st.range.end - st.range.start) + " từ</div>";
        }
        if (k2 === cur && !finished) {
          var mx2 = x > 50 ? x - 17 : x + 17;
          html += '<img class="ttg-mascot-here" src="' + MASCOT + '" alt="Bé Rái Cá dẫn đường" style="left:calc(' + mx2 + "% - 29px);top:6px\" />" +
            '<div class="ttg-here-tag" style="left:' + x + '%;top:-6px">Bạn đang ở đây</div>';
        }
        html += "</div>";
      }
      /* banner vùng ở đáy vùng — cửa vào khi đi lên */
      html += '<div class="ttg-region-head"><h3>' + theme.icon + " Vùng " + (r + 1) + " · " + esc(theme.name) + "</h3>" +
        "<p>Cột mốc " + (first + 1) + "–" + (last + 1) + ' · <span class="ttg-region-stars">⭐ ' + regionStars + "/" + regionMax + "</span></p>" +
        '<p class="ttg-region-monster">Quái vùng: <span class="ttg-region-monster-ico" style="font-size:' + monsterPower(theme, 0, false).bannerSize + 'px">' + theme.monster + "</span> <b>" + esc(theme.monsterName) + '</b> <span class="ttg-rank-chip ttg-rank-' + theme.tier + '">' + TIERS[theme.tier].chip + " " + TIERS[theme.tier].name + "</span></p></div>";
      html += "</section>";
    }
    html += "</div>";
    scroll.innerHTML = html;
    Array.prototype.forEach.call(scroll.querySelectorAll("[data-ttg-node]"), function (btn) {
      btn.addEventListener("click", function () { openNodeSheet(Number(btn.getAttribute("data-ttg-node"))); });
    });
    Array.prototype.forEach.call(scroll.querySelectorAll("[data-ttg-boss]"), function (btn) {
      btn.addEventListener("click", function () { openBossSheet(Number(btn.getAttribute("data-ttg-boss"))); });
    });
    if (scrollToCurrent) {
      var curBtn = scroll.querySelector('[data-ttg-node="' + cur + '"]');
      if (curBtn) setTimeout(function () { curBtn.scrollIntoView({ block: "center", behavior: "auto" }); }, 60);
    }
  }


  /* ---------------- bảng xếp hạng game từng cột mốc ----------------
     Anh Huy 2026-12-12: mỗi cột mốc một bảng riêng (điểm trận,
     thời gian, EXP, sao) kiểu game show, bục KING/2/3 — tách hẳn
     bảng thành tích học tập. Server giữ thành tích tốt nhất mỗi
     người ở mỗi mốc; khách xem được, đăng nhập mới ghi kết quả. */
  function fmtBattleTime(ms) {
    var sec = Math.max(0, Math.round(Number(ms) / 1000));
    var m = Math.floor(sec / 60), r = sec % 60;
    return m > 0 ? m + ":" + (r < 10 ? "0" : "") + r : r + " giây";
  }
  function boardRowHtml(row) {
    var medals = ["🥇", "🥈", "🥉"];
    return '<div class="ttg-board-row' + (row.is_me ? " ttg-board-me" : "") + '">' +
      '<span class="ttg-board-rank">' + (medals[row.rank - 1] || row.rank) + "</span>" +
      '<span class="ttg-board-name">' + esc(row.nickname || "Bạn học") + (row.is_me ? " (bạn)" : "") +
      "<small>⭐ " + row.stars + " · 🎯 " + row.correct_count + "/" + row.total_count +
      " · ✨ " + (row.exp_gained > 0 ? "+" : "") + row.exp_gained + " EXP</small></span>" +
      '<span class="ttg-board-nums">' + Number(row.score).toLocaleString("vi-VN") + " điểm" +
      "<small>⏱️ " + fmtBattleTime(row.time_ms) + "</small></span></div>";
  }
  function podiumHtml(rows) {
    if (!rows || !rows.length) return "";
    var slots = [rows[1], rows[0], rows[2]];
    var crowns = ["🥈", "👑", "🥉"];
    var labels = ["Hạng 2", "KING", "Hạng 3"];
    return '<div class="ttg-podium">' + slots.map(function (row, i) {
      if (!row) return '<div class="ttg-podium-slot ttg-podium-empty"><div class="ttg-podium-crown">' + crowns[i] +
        '</div><div class="ttg-podium-name">—</div><div class="ttg-podium-bar ttg-podium-bar-' + i + '">' + labels[i] + "</div></div>";
      return '<div class="ttg-podium-slot' + (i === 1 ? " ttg-podium-king" : "") + (row.is_me ? " ttg-board-me" : "") + '">' +
        '<div class="ttg-podium-crown">' + crowns[i] + "</div>" +
        '<div class="ttg-podium-name">' + esc(row.nickname || "Bạn học") + (row.is_me ? " (bạn)" : "") + "</div>" +
        '<div class="ttg-podium-score">' + Number(row.score).toLocaleString("vi-VN") + " điểm</div>" +
        '<div class="ttg-podium-time">⏱️ ' + fmtBattleTime(row.time_ms) + " · ⭐ " + row.stars + "</div>" +
        '<div class="ttg-podium-bar ttg-podium-bar-' + i + '">' + labels[i] + "</div></div>";
    }).join("") + "</div>";
  }
  /* Bảng vàng hiện hạng 1-50 (Anh Huy chốt 2026-12-12): bục
     KING/2/3 ở đầu, hạng 4-50 danh sách cuộn; ai điểm cao vượt
     vào top 50 sẽ thay chỗ người hạng dưới. Tổng số nhà chinh
     phục luôn ghi rõ, người xem ngoài top 50 vẫn thấy hạng mình. */
  var BOARD_LIMIT = 50;
  function boardLoggedIn() {
    return !!(window.ttcApi && typeof window.ttcApi.getToken === "function" && window.ttcApi.getToken());
  }
  /* Thông báo trạng thái của người xem trên bảng vàng (Anh Huy
     2026-12-12, tinh chỉnh cùng ngày): KHÔNG banner to — chỉ một
     dòng chữ nhỏ nằm ngay dưới dòng hạng cuối của bảng (cuộn tới
     hạng 50 mới thấy) khi chưa lọt top / chưa có thành tích /
     chưa đăng nhập. Trong top 50 giữ dòng hạng gọn dưới bảng. */
  function myBoardStatusHtml(data, cap, total) {
    if (data && data.me) {
      if (data.me.rank > cap) {
        return '<div class="ttg-board-status">😢 Bạn chưa lọt top ' + cap + " — bạn đang hạng #" +
          data.me.rank + " / " + total + " nhà chinh phục · " +
          Number(data.me.score).toLocaleString("vi-VN") + " điểm · ⏱️ " + fmtBattleTime(data.me.time_ms) +
          ". Đấu lại ghi điểm cao hơn để leo vào bảng vàng nhé! 💪</div>";
      }
      return "";
    }
    if (boardLoggedIn()) {
      return '<div class="ttg-board-status">📭 Bạn chưa có thành tích ở cột mốc này — thắng một trận để ghi tên lên bảng vàng!</div>';
    }
    return '<div class="ttg-board-status">🔐 Đăng nhập để ghi tên mình lên bảng vàng nhé!</div>';
  }
  function myRankLineHtml(data, cap, total) {
    if (!data || !data.me || data.me.rank > cap) return "";
    return '<div class="ttg-my-rank">🏅 Hạng của bạn: <b>#' + data.me.rank + "</b> / " + total +
      " nhà chinh phục · " + Number(data.me.score).toLocaleString("vi-VN") + " điểm · ⏱️ " +
      fmtBattleTime(data.me.time_ms) + "</div>";
  }
  function nodeBoardHtml(data, limit) {
    var rows = (data && data.rows) || [];
    var cap = limit || BOARD_LIMIT;
    if (!rows.length) {
      return '<div class="ttg-board-empty">🏅 Chưa có nhà chinh phục nào ở cột mốc này.<br>Hãy là người đầu tiên ghi tên lên bảng vàng!</div>' +
        myBoardStatusHtml(data, cap, 0);
    }
    var total = Number(data.total_players) || rows.length;
    var shown = Math.min(rows.length, cap);
    var html = '<div class="ttg-board-meta">👥 ' + total + " nhà chinh phục · Bảng vàng hạng 1–" + shown +
      (total > cap ? " · Điểm cao hơn sẽ thay chỗ trong top " + cap + "!" : "") + "</div>";
    html += podiumHtml(rows);
    var rest = rows.slice(3, cap);
    /* Dòng thông báo nhỏ nằm ngay dưới dòng hạng cuối (hạng 50
       khi bảng đầy) trong vùng cuộn — cuộn tới cuối mới thấy. */
    var status = myBoardStatusHtml(data, cap, total);
    if (rest.length) {
      html += '<div class="ttg-board-list ttg-board-scroll">' + rest.map(boardRowHtml).join("") + status + "</div>";
    } else {
      html += status;
    }
    html += myRankLineHtml(data, cap, total);
    return html;
  }
  function loadNodeBoard(el, level, kind, nodeIndex, limit) {
    if (!el) return;
    if (!window.ttcApi || typeof window.ttcApi.gameNodeBoard !== "function") {
      el.innerHTML = '<div class="ttg-board-empty">Chưa tải được bảng xếp hạng lúc này.</div>';
      return;
    }
    window.ttcApi.gameNodeBoard(level, kind, nodeIndex).then(function (data) {
      el.innerHTML = nodeBoardHtml(data, limit);
    }).catch(function () {
      el.innerHTML = '<div class="ttg-board-empty">Chưa tải được bảng xếp hạng lúc này, bạn thử lại sau nhé.</div>';
    });
  }
  function sheetBoardHtml() {
    return '<div class="ttg-sheet-board"><h4>🏆 Bảng vàng cột mốc này</h4>' +
      '<div id="ttgSheetBoard"><div class="ttg-board-empty">Đang tải bảng xếp hạng…</div></div></div>';
  }

  /* ---------------- hộp thoại cột mốc / boss ---------------- */
  function closeSheet() {
    var back = $(".ttg-sheet-back");
    if (back) back.remove();
  }
  function sheet(html) {
    closeSheet();
    var back = document.createElement("div");
    back.className = "ttg-sheet-back";
    back.innerHTML = '<div class="ttg-sheet" role="dialog">' + html + "</div>";
    back.addEventListener("click", function (e) { if (e.target === back) closeSheet(); });
    document.body.appendChild(back);
    return back;
  }
  function openNodeSheet(k) {
    var level = S.level;
    var st = nodeState(level, k);
    var theme = regionTheme(level, regionOfNode(k));
    var words = levelWords(level).slice(st.range.start, st.range.end);
    if (!st.unlocked) {
      var bossGate = k > 0 && k % REGION_NODES === 0;
      sheet('<div class="ttg-sheet-ico">🔒</div><h3>Cột mốc ' + (k + 1) + " đang khóa</h3>" +
        "<p>" + (bossGate
          ? "Hãy đánh thắng 👑 Cổng Boss của vùng trước để mở đường sang vùng đất mới nhé!"
          : "Hãy chinh phục cột mốc " + k + " trước, Bé Rái Cá sẽ mở đường cho bạn đi tiếp.") + "</p>" +
        '<div class="ttg-btnrow"><button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-close>Đã hiểu</button></div>');
      bindSheetClose();
      return;
    }
    var learned = Math.max(0, Math.min(words.length, st.index - st.range.start));
    sheet('<div class="ttg-sheet-ico">' + theme.icon + "</div>" +
      "<h3>Cột mốc " + (k + 1) + " · " + esc(theme.name) + "</h3>" +
      '<div class="ttg-sheet-stars">' + starsHtml(st.stars) + "</div>" +
      "<p>" + words.length + " từ mới · Đã đi qua " + learned + "/" + words.length + " từ" +
      (st.rec && st.rec.best ? " · Điểm cao nhất: <b>" + Number(st.rec.best).toLocaleString("vi-VN") + "</b>" : "") +
      "<br>Quái giữ mốc: " + theme.monster + " <b>" + esc(theme.monsterName) + "</b>" +
      (monsterPower(theme, k % REGION_NODES, false).evo ? " · " + monsterPower(theme, k % REGION_NODES, false).accessory + " " + monsterPower(theme, k % REGION_NODES, false).evo : "") +
      ' <span class="ttg-rank-chip ttg-rank-' + theme.tier + '">' + TIERS[theme.tier].chip + " Cấp bậc " + TIERS[theme.tier].name + "</span> — “" + esc(theme.taunt) + "”</p>" +
      "<p>Học bài trước cho chắc, rồi đấu quái bằng trắc nghiệm 4 đáp án. Thắng trận nhận sao, điểm và mở cột mốc tiếp theo!</p>" +
      '<div class="ttg-btnrow">' +
      '<button type="button" class="ttg-btn ttg-btn-main" data-ttg-learn>📖 Học bài</button>' +
      '<button type="button" class="ttg-btn ttg-btn-battle" data-ttg-battle>⚔️ ' + (st.passed ? "Đấu lại nâng sao" : "Đấu quái") + "</button>" +
      "</div>" +
      sheetBoardHtml() +
      '<div class="ttg-btnrow"><button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-close>Để sau</button></div>');
    bindSheetClose();
    loadNodeBoard(document.getElementById("ttgSheetBoard"), level, "node", k, BOARD_LIMIT);
    $("[data-ttg-learn]").addEventListener("click", function () { closeSheet(); startLearn(k); });
    $("[data-ttg-battle]").addEventListener("click", function () { closeSheet(); startBattle({ kind: "node", node: k }); });
  }
  function openBossSheet(r) {
    var level = S.level;
    var boss = bossState(level, r);
    var theme = regionTheme(level, r);
    if (!boss) return;
    if (!boss.unlocked) {
      sheet('<div class="ttg-sheet-ico">🔒</div><h3>Cổng Boss đang khóa</h3>' +
        "<p>Chinh phục hết các cột mốc của vùng <b>" + esc(theme.name) + "</b> rồi quay lại thách đấu " +
        theme.monster + " <b>" + esc(theme.monsterName) + "</b> nhé!</p>" +
        '<div class="ttg-btnrow"><button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-close>Đã hiểu</button></div>');
      bindSheetClose();
      return;
    }
    sheet('<div class="ttg-sheet-ico" style="font-size:' + Math.min(96, 56 + r * 4) + 'px">' + theme.monster + "</div>" +
      "<h3>👑 Cổng Boss · " + esc(theme.name) + "</h3>" +
      '<div class="ttg-sheet-stars">' + starsHtml(boss.stars) + "</div>" +
      '<p><span class="ttg-rank-chip ttg-rank-' + monsterPower(theme, 10, true).tier + '">' + monsterPower(theme, 10, true).tierChip + " Boss cấp bậc " + monsterPower(theme, 10, true).tierName + "</span></p>" +
      "<p>“" + esc(theme.taunt) + "”<br>Trận ôn trộn <b>" + BOSS_QUESTIONS + " câu</b> từ khắp vùng đất, đồng hồ nhanh hơn, chỉ có 3 tim. Thắng boss để mở vùng đất tiếp theo!" +
      (boss.rec && boss.rec.best ? "<br>Điểm cao nhất: <b>" + Number(boss.rec.best).toLocaleString("vi-VN") + "</b>" : "") + "</p>" +
      '<div class="ttg-btnrow"><button type="button" class="ttg-btn ttg-btn-battle" data-ttg-bossfight>⚔️ Thách đấu Boss</button></div>' +
      sheetBoardHtml() +
      '<div class="ttg-btnrow"><button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-close>Để sau</button></div>');
    bindSheetClose();
    loadNodeBoard(document.getElementById("ttgSheetBoard"), level, "boss", r, BOARD_LIMIT);
    $("[data-ttg-bossfight]").addEventListener("click", function () { closeSheet(); startBattle({ kind: "boss", region: r }); });
  }
  function bindSheetClose() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-ttg-close]"), function (b) {
      b.addEventListener("click", closeSheet);
    });
  }

  /* ---------------- học bài ---------------- */
  function startLearn(k) {
    var range = nodeRange(S.level, k);
    S.learn = {
      node: k, idx: 0,
      words: levelWords(S.level).slice(range.start, range.end),
      seen: {}, unsure: {}
    };
    S.view = "learn";
    paintHud();
    renderLearnCard();
  }
  function renderLearnCard() {
    var L = S.learn;
    var scroll = document.getElementById("ttgScroll");
    var w = L.words[L.idx];
    L.seen[L.idx] = true;
    var seenCount = Object.keys(L.seen).length;
    var hanziCls = w.h.length > 2 ? " ttg-hanzi-long" : "";
    var dots = L.words.map(function (_, i) {
      return '<span class="ttg-dot' + (i === L.idx ? " ttg-cur" : (L.seen[i] ? " ttg-seen" : "")) + '"></span>';
    }).join("");
    scroll.innerHTML =
      '<div class="ttg-view ttg-view-plain">' +
      '<h2 class="ttg-view-title">📖 Học bài · Cột mốc ' + (L.node + 1) + "</h2>" +
      '<p class="ttg-view-sub">Xem kỹ từng từ, nghe đọc mẫu, đánh dấu từ chưa chắc để ôn kỹ khi đấu quái</p>' +
      '<div class="ttg-learn-top"><div class="ttg-progress-track"><div class="ttg-progress-fill" style="width:' +
      Math.round(seenCount / L.words.length * 100) + '%"></div></div>' +
      '<span class="ttg-learn-count">' + (L.idx + 1) + "/" + L.words.length + " từ</span></div>" +
      '<div class="ttg-card ttg-wordcard">' +
      '<div class="ttg-hanzi-box"><span class="ttg-hanzi' + hanziCls + '">' + esc(w.h) + "</span></div>" +
      '<p class="ttg-pinyin">' + esc(w.p) + "</p>" +
      (w.v ? '<p class="ttg-hanviet">' + esc(w.v) + "</p>" : "") +
      '<p class="ttg-meaning">' + esc(w.m) + "</p>" +
      (w.t ? '<span class="ttg-type-chip">' + esc(w.t) + "</span>" : "") +
      (w.explanation ? '<p class="ttg-word-meta">' + esc(w.explanation) + "</p>" : "") +
      (w.components ? '<p class="ttg-word-meta">🧩 Cấu tạo: ' + esc(w.components) + (w.radical ? " · Bộ thủ: " + esc(w.radical) : "") + "</p>" : "") +
      (w.example ? '<div class="ttg-example"><div class="ttg-ex-zh">' + esc(w.example) + '</div>' +
        '<div class="ttg-ex-py">' + esc(w.examplePinyin || "") + '</div>' +
        '<div class="ttg-ex-vi">' + esc(w.exampleMeaning || "") + "</div></div>" : "") +
      '<div style="margin-top:12px">' +
      '<button type="button" class="ttg-listen-btn" data-ttg-say-word>🔊 Nghe từ</button>' +
      (w.example ? '<button type="button" class="ttg-listen-btn" data-ttg-say-ex>🔊 Nghe ví dụ</button>' : "") +
      '<button type="button" class="ttg-unsure-btn' + (L.unsure[L.idx] ? " ttg-on" : "") + '" data-ttg-unsure>' +
      (L.unsure[L.idx] ? "★ Đã đánh dấu chưa chắc" : "☆ Đánh dấu chưa chắc") + "</button></div>" +
      "</div>" +
      '<div class="ttg-dots">' + dots + "</div>" +
      '<div class="ttg-learn-nav">' +
      '<button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-prev ' + (L.idx === 0 ? "disabled" : "") + ">← Từ trước</button>" +
      (L.idx < L.words.length - 1
        ? '<button type="button" class="ttg-btn ttg-btn-main" data-ttg-next>Từ tiếp theo →</button>'
        : '<button type="button" class="ttg-btn ttg-btn-battle" data-ttg-fight>⚔️ Đấu quái ngay!</button>') +
      "</div>" +
      '<div class="ttg-btnrow" style="max-width:640px;margin-left:auto;margin-right:auto">' +
      '<button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-backmap>🗺️ Về bản đồ</button>' +
      (L.idx < L.words.length - 1 ? '<button type="button" class="ttg-btn ttg-btn-battle" data-ttg-fight>⚔️ Bỏ qua, đấu quái luôn</button>' : "") +
      "</div></div>";
    scroll.scrollTop = 0;
    var bind = function (sel, fn) { var el = $(sel, scroll); if (el) el.addEventListener("click", fn); };
    bind("[data-ttg-say-word]", function () { speakZh(w.h); });
    bind("[data-ttg-say-ex]", function () { speakZh(w.example); });
    bind("[data-ttg-unsure]", function () { L.unsure[L.idx] = !L.unsure[L.idx]; renderLearnCard(); });
    bind("[data-ttg-prev]", function () { if (L.idx > 0) { L.idx--; renderLearnCard(); } });
    bind("[data-ttg-next]", function () { if (L.idx < L.words.length - 1) { L.idx++; renderLearnCard(); } });
    bind("[data-ttg-backmap]", function () { renderMap(false); });
    Array.prototype.forEach.call(scroll.querySelectorAll("[data-ttg-fight]"), function (b) {
      b.addEventListener("click", function () {
        var unsureWords = Object.keys(L.unsure).filter(function (i) { return L.unsure[i]; })
          .map(function (i) { return L.words[Number(i)]; });
        startBattle({ kind: "node", node: L.node, unsureWords: unsureWords });
      });
    });
  }

  /* ---------------- sinh câu hỏi ---------------- */
  function meaningTokens(s) {
    return String(s || "").toLowerCase().split(/[^a-zà-ỹ]+/).filter(function (t) { return t.length >= 2; });
  }
  function glossSegments(s) {
    return String(s || "").toLowerCase().split(/[;,\/]/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function pinyinWithTone(s) {
    return String(s || "").toLowerCase().replace(/u:/g, "ü").replace(/v/g, "ü").replace(/[^a-zà-ỹü]/g, "");
  }
  /* âm dễ nhầm cho người học (Anh Huy 2026-12-13: câu vẫn dễ chọn — tăng bẫy âm):
     zh/z, ch/c, sh/s, n/l, bật hơi b/p d/t g/k, vận -n/-ng, u/ü */
  function pyToneless(p) {
    return String(p || "").toLowerCase()
      .replace(/[āáǎà]/g, "a").replace(/[ēéěè]/g, "e").replace(/[īíǐì]/g, "i")
      .replace(/[ōóǒò]/g, "o").replace(/[ūúǔù]/g, "u").replace(/[ǖǘǚǜü]/g, "v")
      .replace(/[^a-z]/g, "");
  }
  function pyInitial(t) { var m = t.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/); return m ? m[1] : ""; }
  var CONF_INIT = { zh: "z", z: "zh", ch: "c", c: "ch", sh: "s", s: "sh", n: "l", l: "n", r: "l", b: "p", p: "b", d: "t", t: "d", g: "k", k: "g", j: "q", q: "j", x: "q" };
  function pySyllables(t) {
    var out = [], pos = 0, m;
    var re = /(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(iang|iong|uang|iao|ian|uai|uan|ang|eng|ong|ai|ei|ao|ou|an|en|er|ia|ie|iu|in|ing|ua|uo|ui|un|ve|van|vn|a|o|e|i|u|v)/g;
    while ((m = re.exec(t)) !== null) {
      if (m.index !== pos) break;
      out.push(m[0]); pos = re.lastIndex;
      if (pos >= t.length) break;
    }
    if (pos < t.length) out.push(t.slice(pos));
    return out.filter(Boolean);
  }
  function syllableNear(a, b) {
    if (a === b) return 7;
    var ia = pyInitial(a), ib = pyInitial(b);
    var fa = a.slice(ia.length), fb = b.slice(ib.length);
    var s = 0;
    if (CONF_INIT[ia] && CONF_INIT[ia] === ib) s += 3; /* cặp âm đầu dễ nhầm */
    if (fa && fa === fb) s += 4; /* cùng vận mẫu */
    else if (fa && fb && fa.replace(/g$/, "") === fb.replace(/g$/, "") && (fa.slice(-2) === "ng" || fb.slice(-2) === "ng")) s += 3; /* -n / -ng */
    else if (fa && fb && fa.replace(/v/g, "u") === fb.replace(/v/g, "u")) s += 3; /* u / ü */
    if (ia && ia === ib) s += 1.5;
    return s;
  }
  function soundConfuseScore(wp, tp) {
    var a = pyToneless(wp), b = pyToneless(tp);
    if (!a || !b) return 0;
    if (a === b) return 16; /* cùng âm, chỉ khác thanh điệu */
    var sa = pySyllables(a), sb = pySyllables(b);
    var s = 0, n = Math.min(sa.length, sb.length);
    for (var i = 0; i < n; i++) s += syllableNear(sa[i], sb[i]);
    if (sa.length && sb.length) s += syllableNear(sa[sa.length - 1], sb[sb.length - 1]) * 0.7; /* vần cuối */
    if (sa.length === sb.length) s += 2; /* cùng số âm tiết */
    return s;
  }
  /* họ chữ cùng thành phần biểu âm (青→清请情晴…): mặt chữ + âm đều gần nhau */
  var PHON_GROUPS = "青清请情晴睛精|包抱饱跑炮泡|方房放防访纺|占站战沾粘|寺等持诗特待|易踢汤场扬|皮被破波坡披|尚常堂掌尝|斤新近听欣|反饭板返贩|古故估固姑苦|可何河歌哥|马妈吗码骂|巴把爸吧爬疤|白百拍怕柏伯|生姓星性胜牲|正证整政征症|工功攻红空贡|中钟种重冲肿|分份纷粉芬|交校效较胶郊|且姐借租组祖|者这着都著|京景惊影|良粮浪娘狼|羊洋样养氧|票漂飘瓢|冬终疼|永泳咏|令领冷零龄铃|昌唱倡猖|采菜彩踩睬|干赶杆汗竿|旦但担胆坦|尧浇烧晓绕|少抄炒吵妙秒|昔借错惜腊|夬决快块缺|监蓝篮览滥|扁遍编骗篇偏|曾增层赠憎|卖读续赎|亥该孩核刻咳|曷渴喝揭歇|仑论伦轮抡|圭挂桂街鞋|仓枪抢创苍|乔桥骄娇轿|兆跳桃逃挑".split("|").map(function (g) { return g.split(""); });
  /* nhóm chữ Hán nhìn giống nhau, dễ nhầm (Anh Huy góp ý 2026-12-12) — tách sẵn một lần cho nhẹ máy */
  var LOOK_GROUPS = "未末|日目曰|人入八|大太犬天夫|王玉主|买卖|听斤|午牛|千干于|己已巳|刀力|白百自|问间|喝渴|晴睛请清情|远运|进近|钱浅线|像象|候侯|冷泠|快块|坐座|作昨|哪那|吗妈|吧爸|他她它|的得地|在再|做作|戴带|订定|停庭|待代|望忘|想相|爱受|觉学|读续|话活|语五|说悦|认让|识织|谢射|课棵|试诚|诚城|词司|调周|谈炎|论伦|记纪|讲井|许午|评平|该孩|详样|误吴|谁难准|备条各|辨辩辫|燥躁澡|陪赔培|即既|拔拨|幕墓募暮|壁璧|赢嬴|微徽".split("|").map(function (g) { return g.split(""); });
  /* bản đồ đồng nghĩa ngữ nghĩa (LLM rerank 2026-12-13): entry_id -> [entry_id gần nghĩa...] */
  var synById = null;
  function synonymRank(word) {
    var ids = (window.OTTER2_SYNONYMS || {})[String(word.entry_id || "")];
    if (!ids || !ids.length) return null;
    var rank = {};
    ids.forEach(function (id, i) { rank[String(id)] = i; });
    return rank;
  }
  function synonymWords(word) {
    var ids = (window.OTTER2_SYNONYMS || {})[String(word.entry_id || "")];
    if (!ids || !ids.length) return [];
    if (!synById) {
      synById = {};
      ((window.OTTER2_HSK_ALL_DATA && window.OTTER2_HSK_ALL_DATA.words) || []).forEach(function (w) {
        if (w.entry_id) synById[String(w.entry_id)] = w;
      });
    }
    return ids.map(function (id) { return synById[String(id)]; }).filter(Boolean);
  }
  function distractors(level, word, field, count, kind) {
    var targetPyTone = pinyinWithTone(word.p);
    /* mọi cách đọc của chữ đích trong ngân hàng (từ đa âm như 重 chóng/zhòng có 2 mục) */
    var altPyTones = {};
    levelWords(level).forEach(function (w) {
      if (w.h === word.h) { var ap = pinyinWithTone(w.p); if (ap) altPyTones[ap] = 1; }
    });
    var targetLookGroups = LOOK_GROUPS.filter(function (g) {
      return g.some(function (c) { return String(word.h).indexOf(c) >= 0; });
    });
    var targetPhonGroups = PHON_GROUPS.filter(function (g) {
      return g.some(function (c) { return String(word.h).indexOf(c) >= 0; });
    });
    function poolFilter(w) {
      if (w === word || !w[field] || w[field] === word[field]) return false;
      /* cùng chữ Hán (mục trùng / từ đa âm trong ngân hàng) không bao giờ làm đáp án nhiễu:
         nghĩa hay âm kia của chính chữ này cũng đúng — thành 2 đáp án đúng */
      if (w.h === word.h) return false;
      /* câu NGHE + câu ĐỌC: cấm đáp án nhiễu trùng bất kỳ cách đọc nào của chữ đích,
         kể cả âm phụ (nghe "chóng" mà đáp án có 虫 thì tai chọn 虫 cũng hợp lý) */
      if ((kind === "listen" || field === "p") && altPyTones[pinyinWithTone(w.p)]) return false;
      return true;
    }
    var pool = levelWords(level).filter(poolFilter);
    /* đồng nghĩa thật sự thường nằm ở cấp khác (危险 HSK4 ~ 危急 HSK6): mượn thêm ứng viên
       từ các cấp lân cận cho câu nghĩa/chữ Hán ở mức Khó (Anh Huy: đồng nghĩa càng tốt) */
    if (S.diff === "hard" && (field === "m" || field === "h")) {
      [level - 3, level - 2, level - 1, level + 1, level + 2, level + 3].forEach(function (lv) {
        if (lv >= 1 && lv <= 9) pool = pool.concat(levelWords(lv).filter(poolFilter));
      });
    }
    /* từ đồng nghĩa thật sự (bản đồ LLM) được nạp thẳng vào pool ở mức Khó,
       kể cả khi nằm ngoài các cấp lân cận — vẫn qua poolFilter như mọi ứng viên */
    var synRank = (S.diff === "hard" && (field === "m" || field === "h")) ? synonymRank(word) : null;
    if (synRank) {
      var inPool = {};
      pool.forEach(function (w) { inPool[String(w.entry_id || "")] = 1; });
      synonymWords(word).forEach(function (w) {
        if (!inPool[String(w.entry_id || "")] && poolFilter(w)) pool.push(w);
      });
    }
    /* đồng nghĩa thật sự: so cả nghĩa + phần giải thích tiếng Việt, trọng số theo độ hiếm
       của từ (IDF) để từ chung chung không lấn át từ mang nghĩa thật */
    var idfCache = distractors._idf || (distractors._idf = {});
    if (!idfCache[level]) {
      var df = {};
      levelWords(level).forEach(function (w) {
        var seen = {};
        meaningTokens(w.m + " " + (w.explanation || "")).forEach(function (t) {
          if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1; }
        });
      });
      var N = levelWords(level).length, idf = {};
      Object.keys(df).forEach(function (t) { idf[t] = Math.log(1 + N / df[t]); });
      idfCache[level] = idf;
    }
    var IDF = idfCache[level];
    function idfSum(toks) { var s = 0, seen = {}; toks.forEach(function (t) { if (!seen[t]) { seen[t] = 1; s += IDF[t] || 0; } }); return s; }
    var targetToks = meaningTokens(word.m + " " + (word.explanation || ""));
    var targetIdf = idfSum(targetToks);
    var targetSegs = glossSegments(word.m);
    var scored = pool.map(function (w) {
      var score = Math.random() * (S.diff === "hard" ? 0.25 : 0.6);
      if (w.t && word.t && w.t === word.t) score += 3;
      if (Math.abs(String(w.h).length - String(word.h).length) === 0) score += 1.5;
      /* đáp án nhiễu khó đoán hơn (Anh Huy góp ý 2026-12-12): nghĩa gần nhau, âm gần nhau, chữ giống nhau */
      var wt = meaningTokens(w.m + " " + (w.explanation || ""));
      var seenTok = {}, sharedIdf = 0;
      wt.forEach(function (t) { if (!seenTok[t] && targetToks.indexOf(t) >= 0) { seenTok[t] = 1; sharedIdf += IDF[t] || 0; } });
      var candIdf = idfSum(wt);
      var overlap = (targetIdf && candIdf) ? sharedIdf / Math.sqrt(targetIdf * candIdf) : 0;
      var wLow = String(w.m || "").toLowerCase(), tLow = String(word.m || "").toLowerCase();
      /* trùng một đoạn nghĩa ngắn = đồng nghĩa tốt (cộng điểm); chỉ khi đoạn trùng chiếm
         phần lớn nghĩa đích mới coi là cũng-đúng-được */
      var segClash = false, segBoost = 0;
      glossSegments(w.m).forEach(function (s) {
        if (targetSegs.indexOf(s) >= 0) {
          if (s.length >= Math.max(4, tLow.length * 0.5)) segClash = true;
          else segBoost += 14;
        }
      });
      /* đoạn nghĩa này chứa trọn đoạn nghĩa kia (vd "ra ngoài" trong "đi ra ngoài") cũng là cũng-đúng-được */
      var segSub = targetSegs.some(function (ts) {
        return glossSegments(w.m).some(function (ws) {
          return ws.length >= 3 && ts.length >= 3 && (ts.indexOf(ws) >= 0 || ws.indexOf(ts) >= 0);
        });
      });
      var ambiguous = overlap > 0.7 || segClash || segSub || (wLow && tLow && (wLow.indexOf(tLow) >= 0 || tLow.indexOf(wLow) >= 0));
      if (ambiguous) score -= 1000; /* tránh đáp án cũng đúng được — mỗi câu chỉ 1 đáp án đúng */
      else score += overlap * 90 + segBoost; /* đồng nghĩa / nghĩa tương đồng càng cao càng khó đoán */
      var mapBonus = 0;
      if (synRank && !ambiguous && synRank[String(w.entry_id || "")] !== undefined) {
        mapBonus = 80 - synRank[String(w.entry_id || "")] * 3; /* đồng nghĩa thật sự theo bản đồ LLM — ưu tiên cao nhất ở mức Khó */
        score += mapBonus;
      }
      var sem = ambiguous ? 0 : (overlap * 90 + segBoost + mapBonus); /* điểm ngữ nghĩa thật — tách khỏi điểm loại từ/độ dài */
      var sndRaw = soundConfuseScore(w.p, word.p);
      var snd = sndRaw + ((pyToneless(w.p) && pyToneless(w.p) === pyToneless(word.p)) ? 10 : 0); /* điểm gần âm — mặt khó của câu pinyin/nghe */
      var vis = 0; /* điểm gần mặt chữ — mặt khó của câu chữ Hán */
      if (field === "m") {
        var mLenRatio = Math.min(wLow.length, tLow.length) / Math.max(1, Math.max(wLow.length, tLow.length));
        score += mLenRatio * 5; /* độ dài nghĩa gần nhau — đáp án đúng không nổi bật vì dài/ngắn khác hẳn */
        if (w.t && word.t && w.t === word.t) score += 5; /* cùng loại từ */
        if (glossSegments(w.m).length === targetSegs.length) score += 3; /* cùng số đoạn nghĩa */
        if (S.diff === "hard" && mLenRatio < 0.5) score -= 14; /* mức Khó: loại nghĩa quá ngắn/dài lệch hẳn */
      }
      if (field === "p") {
        var wp = String(w.p || "").replace(/[^a-z]/gi, "").toLowerCase();
        var tp = String(word.p || "").replace(/[^a-z]/gi, "").toLowerCase();
        if (wp && tp) {
          if (wp === tp) score += 14; /* cùng âm, chỉ khác thanh điệu — khó nhất */
          if (wp.charAt(0) === tp.charAt(0)) score += 3;
          var pre = 0; while (pre < Math.min(wp.length, tp.length) && wp.charAt(pre) === tp.charAt(pre)) pre++;
          score += pre * 1.6;
          var suf = 0; while (suf < Math.min(wp.length, tp.length) && wp.charAt(wp.length - 1 - suf) === tp.charAt(tp.length - 1 - suf)) suf++;
          score += suf * 1.2; /* cùng vận mẫu cuối */
          score -= Math.abs(wp.length - tp.length) * 0.7;
          score += sndRaw * (S.diff === "hard" ? 1.4 : 1); /* bẫy âm đầu/vận dễ nhầm */
        }
      }
      if (field === "h") {
        var sharedChar = 0;
        String(w.h).split("").forEach(function (c) { if (String(word.h).indexOf(c) >= 0) sharedChar++; });
        vis += sharedChar * 5; /* chữ Hán có thành phần giống nhau */
        if (String(w.h).charAt(0) === String(word.h).charAt(0)) vis += 4; /* cùng chữ đầu */
        /* chữ nhìn giống nhau (cặp dễ nhầm kinh điển) — Anh Huy góp ý 2026-12-12 */
        targetLookGroups.forEach(function (g) {
          if (g.some(function (c) { return String(w.h).indexOf(c) >= 0; })) vis += 7;
        });
        /* họ biểu âm: chữ cùng thành phần đọc (清/请/情…) — mặt chữ và âm đều gần */
        var phonHit = 0;
        targetPhonGroups.forEach(function (g) {
          if (g.some(function (c) { return String(w.h).indexOf(c) >= 0; })) phonHit++;
        });
        vis += Math.min(18, phonHit * 9);
        if (String(w.h).length > 1 && String(word.h).length > 1 && String(w.h).charAt(1) === String(word.h).charAt(1)) vis += 3; /* cùng chữ thứ hai */
        score += vis;
        /* đồng nghĩa / nghĩa gần nhau càng tốt (Anh Huy 2026-12-12) */
        if (!ambiguous) score += overlap * 20 + segBoost * 0.5; /* mặt chữ gần + nghĩa gần — khó chọn gấp đôi */
        var wv = String(w.v || "").toLowerCase(), tv = String(word.v || "").toLowerCase();
        if (wv && tv && wv.charAt(0) === tv.charAt(0)) score += 1.5;
      }
      if (kind === "listen") {
        /* câu nghe khó ở ÂM: ưu tiên âm gần giống nhưng khác thanh điệu (tai vẫn phân biệt được) */
        var lp = String(w.p || "").replace(/[^a-z]/gi, "").toLowerCase();
        var ltp = String(word.p || "").replace(/[^a-z]/gi, "").toLowerCase();
        if (lp && ltp) {
          if (lp === ltp) score += 12; /* cùng âm, chỉ khác thanh điệu */
          var lpre = 0; while (lpre < Math.min(lp.length, ltp.length) && lp.charAt(lpre) === ltp.charAt(lpre)) lpre++;
          score += lpre * 1.4;
          var lsuf = 0; while (lsuf < Math.min(lp.length, ltp.length) && lp.charAt(lp.length - 1 - lsuf) === ltp.charAt(ltp.length - 1 - lsuf)) lsuf++;
          score += lsuf * 1.1;
          score -= Math.abs(lp.length - ltp.length) * 0.7;
          score += sndRaw * (S.diff === "hard" ? 1.4 : 1); /* bẫy âm đầu/vận dễ nhầm */
        }
      }
      return { w: w, score: score, ambiguous: ambiguous, sem: sem, snd: snd, vis: vis };
    }).sort(function (a, b) { return b.score - a.score; });
    var out = [], seen = {};
    seen[word[field]] = 1;
    /* đáp án nhiễu phải CÙNG SỐ CHỮ với đáp án đúng (Anh Huy góp ý 2026-12-12: khác độ dài là đoán ra ngay) */
    /* đáp án "cũng đúng được" bị loại hẳn, chỉ dùng khi ngân hàng cạn đáp án sạch */
    var clean = scored.filter(function (s) { return !s.ambiguous; });
    var ordered;
    if (S.diff === "easy") {
      /* mức DỄ (đã nâng độ khó 2026-12-12 — người dùng chê dễ quá): nhiễu cùng số chữ và
         tương đồng ở mức TRUNG BÌNH — không còn đáp án khác hẳn dễ loại trừ, nhưng chưa tới mức
         gần giống của mức Khó */
      var asc = clean.slice().sort(function (a, b) { return a.score - b.score; });
      var sameLenAsc = asc.filter(function (s) { return String(s.w.h).length === String(word.h).length; });
      var base = sameLenAsc.length >= count ? sameLenAsc : asc;
      var start = Math.floor(base.length * 0.45);
      ordered = base.slice(start).concat(base.slice(0, start))
        .concat(scored.filter(function (s) { return s.ambiguous; }));
    } else {
      /* mức KHÓ: MỌI loại câu (chữ Hán, pinyin, nghĩa, nghe) đều phải tương đồng với đáp án đúng
         (Anh Huy chốt 2026-12-12) — cùng số chữ + điểm tương đồng cao nhất; đủ ứng viên tương đồng
         thật sự thì loại hẳn ứng viên không giống gì */
      /* đồng nghĩa thật sự đi trước: đủ ứng viên bản đồ qua cổng một-đáp-án thì chỉ dùng
         nhóm đó; thiếu thì bản đồ đứng đầu rồi mới tới ứng viên tương đồng khác */
      var mapClean = synRank ? clean.filter(function (s) { return synRank[String(s.w.entry_id || "")] !== undefined; }) : [];
      var restClean = clean.filter(function (s) { return mapClean.indexOf(s) < 0; });
      function lenEq(s) { return String(s.w.h).length === String(word.h).length; }
      /* cùng số chữ là luật cứng (Anh Huy 2026-12-12) — đứng trên cả ưu tiên đồng nghĩa:
         tầng 1 đồng nghĩa cùng số chữ · tầng 2 ứng viên sạch khác cùng số chữ ·
         tầng 3 đồng nghĩa khác số chữ · tầng 4 còn lại */
      /* tầng 2 = ứng viên khó thật theo đúng mặt của loại câu: nghĩa->ngữ nghĩa, pinyin/nghe->âm, chữ Hán->mặt chữ (+ngữ nghĩa phụ) */
      var keyOf = kind === "listen" ? function (s) { return s.snd || 0; }
        : field === "m" ? function (s) { return s.sem || 0; }
        : field === "h" ? function (s) { return (s.vis || 0) + (s.sem || 0) * 0.3; }
        : function (s) { return s.snd || 0; };
      var semSL = restClean.filter(function (s) { return lenEq(s) && keyOf(s) > 0; }).sort(function (a, b) { return keyOf(b) - keyOf(a); });
      var restSL = restClean.filter(function (s) { return lenEq(s) && !(keyOf(s) > 0); });
      var semDL = restClean.filter(function (s) { return !lenEq(s) && keyOf(s) > 0; }).sort(function (a, b) { return keyOf(b) - keyOf(a); });
      var restDL = restClean.filter(function (s) { return !lenEq(s) && !(keyOf(s) > 0); });
      var poolHard = mapClean.filter(lenEq)
        .concat(semSL).concat(restSL)
        .concat(mapClean.filter(function (s) { return !lenEq(s); }))
        .concat(semDL).concat(restDL);
      var similar = poolHard.filter(function (s) { return s.score >= 3; });
      ordered = (similar.length >= count ? similar : poolHard)
        .concat(scored.filter(function (s) { return s.ambiguous; }));
    }
    /* đảo lộn đáp án nhiễu: bốc ngẫu nhiên trong nhóm ứng viên tốt nhất thay vì luôn 3 cái đầu
       (khách chê xếp A B C D nhàm chán — Anh Huy 2026-12-12) */
    /* chỉ xáo trong nhóm ứng viên gần bằng điểm cao nhất — không pha loãng độ tương đồng */
    var topScore = ordered.length ? ordered[0].score : 0;
    var win = 0;
    while (win < ordered.length && win < count + 1 && ordered[win].score >= topScore * 0.9) win++;
    if (win < count) win = Math.min(ordered.length, count);
    ordered = shuffle(ordered.slice(0, win)).concat(ordered.slice(win));
    var usedSound = {};
    if (kind === "listen") { Object.keys(altPyTones).forEach(function (k) { usedSound[k] = 1; }); }
    /* tránh cả 4 đáp án cùng một vần đầu (toàn B, toàn H — Anh Huy góp ý 2026-12-12):
       tối đa 1 đáp án nhiễu trùng âm đầu với đáp án đúng ở mức Khó */
    var targetInitial = String(word.p || "").replace(/[^a-z]/gi, "").charAt(0).toLowerCase();
    var sameInitialUsed = 0;
    for (var i = 0; i < ordered.length && out.length < count; i++) {
      var v = ordered[i].w[field];
      if (seen[v]) continue;
      if (S.diff === "hard" && (field === "p" || kind === "listen") && targetInitial) {
        var candInitial = String(ordered[i].w.p || "").replace(/[^a-z]/gi, "").charAt(0).toLowerCase();
        if (candInitial === targetInitial && sameInitialUsed >= 1) continue;
        if (candInitial === targetInitial) sameInitialUsed++;
      }
      /* câu NGHE: hai đáp án không được đọc giống hệt nhau (待/戴 cùng dài — Anh Huy góp ý 2026-12-12);
         chỉ giữ âm GẦN giống (khác thanh điệu / khác âm đầu) để khó mà công bằng */
      if (kind === "listen") {
        var snd = pinyinWithTone(ordered[i].w.p);
        if (snd && usedSound[snd]) continue;
        if (snd) usedSound[snd] = 1;
      }
      seen[v] = 1;
      out.push(ordered[i].w);
    }
    /* lượt hai: ngân hàng cạn ứng viên khác vần thì mới cho trùng vần đầu */
    for (var j = 0; j < ordered.length && out.length < count; j++) {
      var v2 = ordered[j].w[field];
      if (seen[v2]) continue;
      if (kind === "listen") {
        var snd2 = pinyinWithTone(ordered[j].w.p);
        if (snd2 && usedSound[snd2]) continue;
        if (snd2) usedSound[snd2] = 1;
      }
      seen[v2] = 1;
      out.push(ordered[j].w);
    }
    return out;
  }
  function makeQuestion(level, word, kind) {
    var field = kind === "meaning" ? "m" : kind === "pinyin" ? "p" : "h";
    var ds = distractors(level, word, field, 3, kind);
    var options = shuffleOptions(word, ds, field);
    return { word: word, kind: kind, options: options, answered: false, firstTry: null };
  }
  function questionKinds(n) {
    var kinds = ["meaning", "hanzi", "pinyin", "listen"];
    var out = [];
    for (var i = 0; i < n; i++) out.push(kinds[i % kinds.length]);
    return shuffle(out);
  }

  /* ---------------- đấu quái ---------------- */
  function startBattle(opts) {
    var level = S.level;
    var theme, words, title, firstPass, recKey, kind = opts.kind;
    var g = gameLevel(level);
    if (kind === "boss") {
      var boss = bossState(level, opts.region);
      theme = regionTheme(level, opts.region);
      var pool = levelWords(level).slice(
        nodeRange(level, boss.firstNode).start, boss.regionEnd);
      words = shuffle(pool).slice(0, BOSS_QUESTIONS);
      title = "👑 Cổng Boss · " + theme.name;
      firstPass = !(boss.rec && Number(boss.rec.stars) > 0);
      recKey = String(opts.region);
    } else {
      var st = nodeState(level, opts.node);
      theme = regionTheme(level, regionOfNode(opts.node));
      words = levelWords(level).slice(st.range.start, st.range.end);
      if (opts.unsureWords && opts.unsureWords.length) {
        var unsureSet = {};
        opts.unsureWords.forEach(function (w) { unsureSet[w.entry_id] = 1; });
        words = words.slice().sort(function (a, b) {
          return (unsureSet[b.entry_id] ? 1 : 0) - (unsureSet[a.entry_id] ? 1 : 0);
        });
      } else words = shuffle(words);
      title = "⚔️ Cột mốc " + (opts.node + 1) + " · " + theme.name;
      firstPass = !st.passed;
      recKey = String(opts.node);
    }
    var kinds = questionKinds(words.length);
    var power = monsterPower(theme, kind === "boss" ? 10 : (opts.node % REGION_NODES), kind === "boss");
    S.battle = {
      power: power, style: monsterStyle(theme),
      kind: kind, node: opts.node, region: opts.region, theme: theme, title: title,
      queue: shuffle(words.map(function (w, i) { return makeQuestion(level, w, kinds[i]); })),
      total: words.length, hp: words.length, hearts: 3,
      firstTryRight: 0, answeredCount: 0, speedBonus: 0, expGained: 0,
      firstPass: firstPass, recKey: recKey, startedAt: Date.now(),
      perQuestionSec: kind === "boss" ? 15 : 20, locked: false, done: false, mistakes: []
    };
    S.view = "battle";
    paintHud();
    renderBattle();
    nextQuestion();
  }
  function battleShellHtml() {
    var B = S.battle;
    return '<div class="ttg-battle" style="background:' + B.theme.battle + '">' +
      '<div class="ttg-battle-top">' +
      '<span class="ttg-hearts" id="ttgHearts"></span>' +
      '<span class="ttg-pill" id="ttgBattleProg"></span>' +
      '<button type="button" class="ttg-hud-btn" data-ttg-quit>🏳️ Rút lui</button></div>' +
      '<div class="ttg-monster" id="ttgMonster">' +
      '<div class="ttg-monster-stage ttg-tier-' + B.power.tier + (B.kind === "boss" ? " ttg-stage-boss" : "") + '" id="ttgMonsterStage">' +
      (B.power.accessory ? '<span class="ttg-monster-accessory">' + B.power.accessory + "</span>" : "") +
      '<span class="ttg-monster-emoji ttg-idle-' + B.style.idle + '" id="ttgMonsterEmoji" style="font-size:' + B.power.size + 'px">' + B.theme.monster + "</span>" +
      '<span class="ttg-monster-shadow ttg-shadow-' + B.style.idle + '" aria-hidden="true"></span></div>' +
      '<div class="ttg-monster-name">' + esc(B.theme.monsterName) +
      (B.power.evo ? ' <span class="ttg-monster-evo">' + B.power.accessory + " " + B.power.evo + "</span>" : "") + "</div>" +
      '<div><span class="ttg-rank-chip ttg-rank-' + B.power.tier + '">' + B.power.tierChip + " Cấp bậc " + B.power.tierName + (B.kind === "boss" ? " · BOSS" : "") + "</span></div>" +
      '<div class="ttg-monster-taunt">“' + esc(B.theme.taunt) + '”</div>' +
      '<div class="ttg-weapon-chip">' + B.style.weapon + " Vũ khí: " + esc(B.style.weaponName) + (B.kind === "boss" ? " · loạt 3 tia!" : "") + "</div>" +
      '<div class="ttg-hp-track"><div class="ttg-hp-fill" id="ttgHpFill"></div></div>' +
      '<div class="ttg-hp-txt" id="ttgHpTxt"></div></div>' +
      '<div class="ttg-timer-row"><div class="ttg-timer-track"><div class="ttg-timer-fill" id="ttgTimerFill" style="width:100%"></div></div><span class="ttg-timer-sec" id="ttgTimerSec"></span></div>' +
      '<div class="ttg-qcard" id="ttgQCard"></div></div>';
  }
  function renderBattle() {
    var scroll = document.getElementById("ttgScroll");
    scroll.innerHTML = battleShellHtml();
    scroll.scrollTop = 0;
    var quit = $("[data-ttg-quit]", scroll);
    if (quit) quit.addEventListener("click", function () {
      clearTimers();
      toast("Đã rút lui an toàn. Tiến độ của bạn vẫn nguyên vẹn 🦦");
      renderMap(false);
    });
    paintBattleHud();
  }
  function paintBattleHud(pendingHeart) {
    var B = S.battle;
    var hearts = document.getElementById("ttgHearts");
    if (hearts) {
      var hh = "";
      for (var i = 0; i < 3; i++) {
        var alive = i < B.hearts || i === pendingHeart;
        hh += '<span class="ttg-heart' + (i === pendingHeart ? " ttg-heart-doomed" : "") + '">' +
          (alive ? "❤️" : "🖤") + "</span>";
      }
      hearts.innerHTML = hh;
    }
    var hp = document.getElementById("ttgHpFill");
    if (hp) hp.style.width = Math.max(0, B.hp / B.total * 100) + "%";
    var hpTxt = document.getElementById("ttgHpTxt");
    if (hpTxt) hpTxt.textContent = "HP quái: " + Math.max(0, B.hp) + "/" + B.total;
    var prog = document.getElementById("ttgBattleProg");
    if (prog) prog.textContent = B.title.replace(/^[^ ]+ /, "") + " · Câu " + Math.min(B.total, B.answeredCount + 1) + "/" + B.total;
  }
  function promptHtml(q) {
    var w = q.word;
    if (q.kind === "meaning") {
      return '<div class="ttg-qkind">Từ này nghĩa là gì?</div><div class="ttg-qprompt">' +
        '<div class="ttg-q-hanzi' + (w.h.length > 2 ? " ttg-long" : "") + '">' + esc(w.h) + "</div>" +
        "</div>";
    }
    if (q.kind === "hanzi") {
      return '<div class="ttg-qkind">Chọn chữ Hán đúng nghĩa</div><div class="ttg-qprompt">' +
        '<div class="ttg-q-text">“' + esc(w.m) + '”</div>' +
        '<div class="ttg-q-sub">Chọn chữ Hán có nghĩa như trên</div></div>';
    }
    if (q.kind === "pinyin") {
      return '<div class="ttg-qkind">Từ này đọc là gì?</div><div class="ttg-qprompt">' +
        '<div class="ttg-q-hanzi' + (w.h.length > 2 ? " ttg-long" : "") + '">' + esc(w.h) + "</div>" +
        "</div>";
    }
    return '<div class="ttg-qkind">Nghe và chọn chữ đúng</div><div class="ttg-qprompt">' +
      '<button type="button" class="ttg-listen-btn" data-ttg-listen style="font-size:17px;padding:12px 26px">🔊 Nghe phát âm</button>' +
      '<div class="ttg-q-sub">Bấm nghe rồi chọn chữ Hán bạn nghe được</div></div>';
  }
  function nextQuestion() {
    var B = S.battle;
    clearTimers();
    if (B.done) return;
    if (B.hearts <= 0) return finishBattle(false);
    if (!B.queue.length) return finishBattle(true);
    var q = B.queue[0];
    B.current = q;
    B.locked = false;
    B.qStartedAt = Date.now();
    paintBattleHud();
    var card = document.getElementById("ttgQCard");
    if (!card) return;
    card.innerHTML = promptHtml(q) +
      '<div class="ttg-opts">' + q.options.map(function (o, i) {
        var inner = q.kind === "hanzi" || q.kind === "listen"
          ? '<span class="ttg-opt-hanzi">' + esc(o.text) + "</span>"
          : esc(o.text);
        return '<button type="button" class="ttg-opt" data-ttg-opt="' + i + '"><span class="ttg-opt-num">' + (i + 1) + "</span>" + inner + "</button>";
      }).join("") + "</div>" +
      '<div class="ttg-feedback" id="ttgFeedback"></div>';
    var listen = $("[data-ttg-listen]", card);
    if (listen) {
      listen.addEventListener("click", function () { speakZh(q.word.h); });
      setTimeout(function () { speakZh(q.word.h); }, 350);
    }
    Array.prototype.forEach.call(card.querySelectorAll("[data-ttg-opt]"), function (btn) {
      btn.addEventListener("click", function () { answerQuestion(Number(btn.getAttribute("data-ttg-opt"))); });
    });
    /* đồng hồ mỗi câu */
    var fill = document.getElementById("ttgTimerFill");
    var totalMs = B.perQuestionSec * 1000;
    var tick = setInterval(function () {
      var left = totalMs - (Date.now() - B.qStartedAt);
      if (fill) {
        fill.style.width = Math.max(0, left / totalMs * 100) + "%";
        fill.classList.toggle("ttg-low", left < 5000);
      }
      var secEl = document.getElementById("ttgTimerSec");
      if (secEl) secEl.textContent = "⏱️ " + Math.max(0, Math.ceil(left / 1000)) + "s";
      if (left <= 0) {
        clearInterval(tick);
        if (!B.locked && !B.done) answerQuestion(-1);
      }
    }, 100);
    S.timers.push(tick);
  }
  function applyExpAndSrs(word, correct) {
    var B = S.battle;
    if (!B.firstPass) return 0;
    var g = gameLevel(S.level);
    var bucket = B.kind === "boss" ? g.boss : g.nodes;
    var rec = bucket[B.recKey] || { stars: 0, best: 0, plays: 0, expWords: [] };
    if (!rec.expWords) rec.expWords = [];
    var posKey = B.kind === "boss" ? word.entry_id : levelWords(S.level).indexOf(word);
    if (rec.expWords.indexOf(posKey) >= 0) return 0;
    rec.expWords.push(posKey);
    bucket[B.recKey] = rec;
    saveGameLevel(S.level, g);
    var entry = pathEntry(S.level);
    var delta = correct ? 10 : -5;
    entry.xp = Math.max(0, entry.xp + delta);
    writePathEntry(S.level, entry);
    paintHud();
    if (typeof window.ttcVocabMemoryRecord === "function" && word.lemma_id) {
      try {
        window.ttcVocabMemoryRecord({
          lemma_id: word.lemma_id, hsk_level: S.level, mode: "game_battle",
          result: correct ? "correct" : "wrong",
          attemptKey: "game-" + S.level + "-" + B.kind + "-" + B.recKey + "-" + word.entry_id
        });
      } catch (e) {}
    }
    return delta;
  }
  /* ---- hiệu ứng trận đấu: quái phóng vũ khí / bị chém trúng ---- */
  function fxBurst(x, y, glyph, big) {
    var battle = $(".ttg-battle");
    if (!battle || reducedMotion()) return;
    var b = document.createElement("span");
    b.className = "ttg-fx-burst" + (big ? " ttg-fx-big" : "");
    b.textContent = glyph;
    b.style.left = x + "px"; b.style.top = y + "px";
    battle.appendChild(b);
    setTimeout(function () { b.remove(); }, 650);
  }
  function monsterAttackFx(onImpact) {
    var B = S.battle;
    var battle = $(".ttg-battle");
    var emoji = document.getElementById("ttgMonsterEmoji");
    var hearts = document.getElementById("ttgHearts");
    var stage = document.getElementById("ttgMonsterStage");
    if (stage) {
      stage.classList.remove("ttg-attacking"); void stage.offsetWidth;
      stage.classList.add("ttg-attacking");
      setTimeout(function () { stage.classList.remove("ttg-attacking"); }, 680);
    }
    sfxMonsterAttack(B.kind === "boss");
    if (!battle || !emoji || !hearts || reducedMotion()) {
      var t0 = setTimeout(onImpact, reducedMotion() ? 60 : 420);
      S.timers.push(t0);
      return;
    }
    if (B.kind === "boss" || B.power.tier >= 4) {
      battle.classList.remove("ttg-screen-shake"); void battle.offsetWidth;
      battle.classList.add("ttg-screen-shake");
      setTimeout(function () { battle.classList.remove("ttg-screen-shake"); }, 520);
    }
    var br = battle.getBoundingClientRect();
    var mr = emoji.getBoundingClientRect();
    var hr = hearts.getBoundingClientRect();
    var sx = mr.left + mr.width / 2 - br.left, sy = mr.top + mr.height * 0.62 - br.top;
    var tx = hr.left + hr.width / 2 - br.left, ty = hr.top + hr.height / 2 - br.top;
    var shots = B.kind === "boss" ? 3 : 1;
    var size = 30 + B.power.tier * 5 + (B.kind === "boss" ? 14 : 0);
    for (var i = 0; i < shots; i++) {
      (function (i) {
        var delay = i * 110;
        var spread = (i - (shots - 1) / 2) * 26;
        var launch = function () {
          var p = document.createElement("span");
          p.className = "ttg-projectile ttg-proj-" + B.style.wclass;
          p.textContent = B.style.weapon;
          p.style.fontSize = size + "px";
          p.style.left = sx + "px"; p.style.top = sy + "px";
          battle.appendChild(p);
          var dx = tx + spread - sx, dy = ty - sy;
          var anim = p.animate([
            { transform: "translate(-50%,-50%) scale(.55) rotate(0deg)", opacity: 0 },
            { transform: "translate(-50%,-50%) scale(1.12) rotate(160deg)", opacity: 1, offset: 0.22 },
            { transform: "translate(calc(-50% + " + dx * 0.55 + "px), calc(-50% + " + (dy * 0.55 - 34) + "px)) scale(1.05) rotate(430deg)", opacity: 1, offset: 0.58 },
            { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(1.25) rotate(720deg)", opacity: 1 }
          ], { duration: 520, easing: "cubic-bezier(.3,.7,.4,1)" });
          anim.onfinish = function () { p.remove(); };
          setTimeout(function () { if (p.parentNode) p.remove(); }, 900);
        };
        if (delay) { var lt = setTimeout(launch, delay); S.timers.push(lt); }
        else launch();
      })(i);
    }
    var impactAt = 520 + (shots - 1) * 110;
    var it = setTimeout(function () {
      fxBurst(tx, ty, "💥", B.kind === "boss");
      sfxImpact();
      onImpact();
    }, impactAt);
    S.timers.push(it);
  }
  function monsterHitFx(defeated) {
    var B = S.battle;
    var battle = $(".ttg-battle");
    var emoji = document.getElementById("ttgMonsterEmoji");
    var stage = document.getElementById("ttgMonsterStage");
    var monster = document.getElementById("ttgMonster");
    if (emoji) { emoji.classList.remove("ttg-hit"); void emoji.offsetWidth; emoji.classList.add("ttg-hit"); }
    if (monster) {
      var dmg = document.createElement("span");
      dmg.className = "ttg-dmg-float";
      dmg.textContent = defeated ? "💫 HẠ GỤC!" : "-1 HP";
      monster.appendChild(dmg);
      setTimeout(function () { dmg.remove(); }, 1050);
      var slash = document.createElement("span");
      slash.className = "ttg-slash";
      slash.textContent = "⚔️";
      monster.appendChild(slash);
      setTimeout(function () { slash.remove(); }, 520);
    }
    if (battle && emoji && !reducedMotion()) {
      var br = battle.getBoundingClientRect(), mr = emoji.getBoundingClientRect();
      fxBurst(mr.left + mr.width / 2 - br.left, mr.top + mr.height / 2 - br.top,
        defeated ? "💫" : "✨", defeated || B.kind === "boss");
    }
    if (defeated && stage) {
      var dt = setTimeout(function () { stage.classList.add("ttg-defeated"); }, 260);
      S.timers.push(dt);
    }
  }

  function answerQuestion(optIdx) {
    var B = S.battle;
    if (B.locked || B.done) return;
    B.locked = true;
    clearTimers();
    var q = B.current;
    var timedOut = optIdx < 0;
    var chosen = timedOut ? null : q.options[optIdx];
    var correct = !!(chosen && chosen.right);
    var isFirstTry = q.firstTry === null;
    if (isFirstTry) q.firstTry = correct;
    var card = document.getElementById("ttgQCard");
    var feedback = document.getElementById("ttgFeedback");
    Array.prototype.forEach.call(card.querySelectorAll("[data-ttg-opt]"), function (btn, i) {
      btn.disabled = true;
      if (q.options[i].right) btn.classList.add("ttg-right");
      else if (i === optIdx) btn.classList.add("ttg-wrong");
    });
    var expDelta = 0;
    if (isFirstTry) { expDelta = applyExpAndSrs(q.word, correct); B.expGained += expDelta; }
    if (correct) {
      B.hp -= 1;
      if (isFirstTry) {
        B.firstTryRight += 1;
        var elapsed = (Date.now() - B.qStartedAt) / 1000;
        B.speedBonus += Math.max(0, Math.round((B.perQuestionSec - elapsed) * 2));
      }
      B.queue.shift();
      B.answeredCount += 1;
      sfxCorrect();
      monsterHitFx(B.hp <= 0);
      if (feedback) {
        feedback.className = "ttg-feedback ttg-good";
        feedback.textContent = "🎯 Đúng rồi! " + q.word.h + " (" + q.word.p + ") — " + q.word.m;
      }
      if (expDelta > 0) {
        var monster = document.getElementById("ttgMonster");
        if (monster) {
          var f = document.createElement("span");
          f.className = "ttg-exp-float"; f.textContent = "+" + expDelta + " EXP";
          monster.appendChild(f);
          setTimeout(function () { f.remove(); }, 1050);
        }
      }
    } else {
      B.hearts -= 1;
      /* ghi lại lỗi sai để tổng kết cuối trận (Anh Huy góp ý 2026-12-12) */
      if (!B.mistakes.some(function (m) { return m.word === q.word; })) {
        var rightOpt = q.options.filter(function (o) { return o.right; })[0];
        B.mistakes.push({ word: q.word, kind: q.kind, chosen: timedOut ? null : (q.options[optIdx] ? q.options[optIdx].text : ""), right: rightOpt ? rightOpt.text : "" });
      }
      var lostHeart = B.hearts; /* vị trí tim vừa mất (0-based) */
      monsterAttackFx(function () {
        paintBattleHud();
        var heartsEl = document.getElementById("ttgHearts");
        var span = heartsEl && heartsEl.children[lostHeart];
        if (span) span.classList.add("ttg-heart-crack");
        var flash = document.createElement("div");
        flash.className = "ttg-hurt-flash";
        document.body.appendChild(flash);
        setTimeout(function () { flash.remove(); }, 480);
      });
      if (feedback) {
        feedback.className = "ttg-feedback ttg-bad";
        feedback.textContent = (timedOut ? "⏰ Hết giờ! " : "💥 Chưa đúng! ") +
          "Đáp án: " + q.word.h + " (" + q.word.p + ") — " + q.word.m + ". Từ này sẽ nằm trong phần tổng kết lỗi sai cuối trận nhé!";
      }
      /* câu sai KHÔNG lặp lại trong 16 câu (Anh Huy chốt 2026-12-12) — chỉ vào tổng kết lỗi sai */
      B.queue.shift();
    }
    paintBattleHud(correct ? undefined : B.hearts);
    var t = setTimeout(function () { nextQuestion(); }, correct ? 950 : 1750);
    S.timers.push(t);
  }
  function finishBattle(won) {
    var B = S.battle;
    B.done = true;
    clearTimers();
    var level = S.level;
    var g = gameLevel(level);
    var bucket = B.kind === "boss" ? g.boss : g.nodes;
    var rec = bucket[B.recKey] || { stars: 0, best: 0, plays: 0, expWords: [] };
    rec.plays = (Number(rec.plays) || 0) + 1;
    rec.lastAt = Date.now();
    var stars = 0, score = 0, advanced = 0;
    if (won) {
      var acc = B.firstTryRight / B.total;
      stars = (B.firstTryRight >= B.total - 1 && B.hearts === 3) ? 3 : (acc >= 0.75 ? 2 : 1);
      score = B.firstTryRight * 100 + B.speedBonus + B.hearts * 150 + (B.kind === "boss" ? 500 : 0);
      rec.stars = Math.max(Number(rec.stars) || 0, stars);
      rec.best = Math.max(Number(rec.best) || 0, score);
      /* qua cột mốc lần đầu: đẩy index + tính mục tiêu ngày */
      if (B.kind === "node" && B.firstPass) {
        var entry = pathEntry(level);
        var range = nodeRange(level, B.node);
        if (entry.index < range.end) {
          advanced = range.end - entry.index;
          entry.index = range.end;
          var today = vnToday();
          if (entry.today !== today) { entry.today = today; entry.todayDone = 0; }
          entry.todayDone += advanced;
          entry.lastDay = today;
          entry.on = true;
          writePathEntry(level, entry);
        }
      }
    }
    bucket[B.recKey] = rec;
    saveGameLevel(level, g);
    pushGameLevel(level);
    pushPathEntry(level);
    paintHud();
    updateHomeTiles();
    renderResult(won, stars, score, advanced, Date.now() - B.startedAt);
  }
  function renderResult(won, stars, score, advanced, timeMs) {
    var B = S.battle;
    S.view = "result";
    var scroll = document.getElementById("ttgScroll");
    /* Nút đi tiếp (Anh Huy 2026-12-12): thắng xong đi thẳng chặng
       kế, không phải quay ra bản đồ rồi bấm lại. */
    var nextBtn = "", nextAction = null, finishedLevel = false;
    if (won && B.kind === "node") {
      var next = B.node + 1;
      if (next >= nodeCount(S.level)) finishedLevel = true;
      else if (next % REGION_NODES === 0 && !nodeState(S.level, next).unlocked) {
        nextAction = { type: "boss", region: regionOfNode(B.node) };
      } else if (nodeState(S.level, next).unlocked) {
        nextAction = { type: "node", node: next };
      }
    }
    if (won && B.kind === "boss") {
      var nextNode = (B.region + 1) * REGION_NODES;
      if (nextNode >= nodeCount(S.level)) finishedLevel = true;
      else nextAction = { type: "node", node: nextNode };
    }
    var premiumLocked = S.level >= 3 && !S.premium;
    if (nextAction) {
      var nextLabel = nextAction.type === "boss" ? "👑 Thách đấu Boss" : "▶ Cột mốc tiếp theo";
      if (premiumLocked) nextLabel += " 🔒";
      nextBtn = '<button type="button" class="ttg-btn ttg-btn-next' +
        (nextAction.type === "boss" ? " ttg-btn-battle" : " ttg-btn-main") +
        '" data-ttg-gonext>' + nextLabel + "</button>";
    } else if (finishedLevel) {
      nextBtn = '<div class="ttg-result-done">🏆 Chúc mừng! Bạn đã chinh phục trọn HSK ' + S.level + "!</div>" +
        '<button type="button" class="ttg-btn ttg-btn-next ttg-btn-main" data-ttg-backmap>🗺️ Về bản đồ</button>';
    }
    scroll.innerHTML =
      '<div class="ttg-view ttg-view-plain"><div class="ttg-card" style="text-align:center">' +
      '<img class="ttg-result-mascot" src="' + (won ? MASCOT_CHEER : MASCOT) + '" alt="Bé Rái Cá" />' +
      '<h2 class="ttg-view-title">' + (won
        ? (B.kind === "boss" ? "👑 Đã hạ gục Boss " + esc(B.theme.monsterName) + "!" : "🎉 Chinh phục thành công cột mốc " + (B.node + 1) + "!")
        : "💪 Suýt nữa thì thắng!") + "</h2>" +
      '<p class="ttg-view-sub">' + (won
        ? "Bé Rái Cá tự hào về bạn lắm! Đường chinh phục lại dài thêm một chặng."
        : "Hết tim rồi, nhưng không sao — học lại bài rồi đấu lại, tiến độ của bạn vẫn nguyên vẹn.") + "</p>" +
      (won ? '<div class="ttg-result-stars">' +
        [1, 2, 3].map(function (i) { return '<span class="' + (i <= stars ? "ttg-earned" : "") + '">⭐</span>'; }).join("") + "</div>" : "") +
      '<div class="ttg-score-rows">' +
      "<div><span>🎯 Trả lời đúng ngay lần đầu</span><b>" + B.firstTryRight + "/" + B.total + " câu</b></div>" +
      "<div><span>❤️ Tim còn lại</span><b>" + Math.max(0, B.hearts) + " tim</b></div>" +
      (won ? "<div><span>⚡ Thưởng tốc độ</span><b>+" + B.speedBonus + " điểm</b></div>" : "") +
      (advanced ? "<div><span>📚 Từ mới đã chinh phục</span><b>+" + advanced + " từ</b></div>" : "") +
      (won ? '<div class="ttg-total"><span>🏅 Điểm trận này</span><b>' + score.toLocaleString("vi-VN") + " điểm</b></div>" : "") +
      (won ? "<div><span>⏱️ Thời gian đấu</span><b>" + fmtBattleTime(timeMs) + "</b></div>" : "") +
      "</div>" +
      (won ? '<div class="ttg-result-board"><h3>🏆 Bảng vàng ' +
        (B.kind === "boss" ? "Cổng Boss" : "cột mốc " + (B.node + 1)) + " · HSK " + S.level + "</h3>" +
        '<div id="ttgResultBoard"><div class="ttg-board-empty">Đang ghi thành tích lên bảng vàng…</div></div></div>' : "") +
      '<div class="ttg-btnrow">' + nextBtn +
      (won ? "" : '<button type="button" class="ttg-btn ttg-btn-main" data-ttg-relearn>📖 Học lại bài</button>') +
      '<button type="button" class="ttg-btn ttg-btn-battle" data-ttg-retry>' + (won ? "⚔️ Đấu lại nâng sao" : "🔁 Đấu lại") + "</button>" +
      (finishedLevel ? "" : '<button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-backmap>🗺️ Về bản đồ</button>') +
      "</div>" +
      (B.mistakes && B.mistakes.length
        ? '<div class="ttg-mistakes"><h3>📝 Tổng kết lỗi sai (' + B.mistakes.length + ' từ) — ôn lại mấy từ này nhé!</h3>' +
          B.mistakes.map(function (m) {
            var w = m.word;
            return '<div class="ttg-mistake"><div class="ttg-mistake-head"><span class="ttg-mistake-h">' + esc(w.h) + '</span>' +
              '<span class="ttg-mistake-p">' + esc(w.p) + (w.v ? ' · <span class="ttc-han-viet">' + esc(w.v) + "</span>" : "") + "</span>" +
              '<button type="button" class="ttg-listen-btn ttg-mistake-say" data-ttg-say="' + esc(w.h) + '">🔊 Nghe</button></div>' +
              '<div class="ttg-mistake-m">' + esc(w.m) + "</div>" +
              '<div class="ttg-mistake-line">' + (m.chosen === null ? "⏰ Bạn đã hết giờ" : "❌ Bạn đã chọn: <b>" + esc(m.chosen) + "</b>") + " · ✅ Đáp án đúng: <b>" + esc(m.right) + "</b></div></div>";
          }).join("") + "</div>"
        : "")  +
      "</div></div>";
    scroll.scrollTop = 0;
    Array.prototype.forEach.call(scroll.querySelectorAll("[data-ttg-say]"), function (b) {
      b.addEventListener("click", function () { speakZh(b.getAttribute("data-ttg-say")); });
    });
    if (won) { confetti(); sfxWin(); }
    if (won) {
      var boardEl = document.getElementById("ttgResultBoard");
      var kind = B.kind, nodeIndex = B.kind === "boss" ? B.region : B.node, lvl = S.level;
      var loggedIn = !!(window.ttcApi && typeof window.ttcApi.getToken === "function" && window.ttcApi.getToken());
      if (loggedIn && typeof window.ttcApi.gameResultSubmit === "function") {
        window.ttcApi.gameResultSubmit({
          level: lvl, kind: kind, node_index: nodeIndex,
          score: score, time_ms: Math.round(timeMs),
          exp_gained: B.expGained || 0, stars: stars,
          correct_count: B.firstTryRight, total_count: B.total
        }).then(function (data) {
          if (boardEl) boardEl.innerHTML = nodeBoardHtml(data, BOARD_LIMIT);
        }).catch(function () { loadNodeBoard(boardEl, lvl, kind, nodeIndex, BOARD_LIMIT); });
      } else {
        /* Khách: nodeBoardHtml tự hiện lời mời đăng nhập ghi danh. */
        loadNodeBoard(boardEl, lvl, kind, nodeIndex, BOARD_LIMIT);
      }
    }
    var bind = function (sel, fn) { var el = $(sel, scroll); if (el) el.addEventListener("click", fn); };
    bind("[data-ttg-backmap]", function () { renderMap(true); });
    bind("[data-ttg-retry]", function () {
      startBattle(B.kind === "boss" ? { kind: "boss", region: B.region } : { kind: "node", node: B.node });
    });
    bind("[data-ttg-relearn]", function () {
      if (B.kind === "node") startLearn(B.node); else renderMap(false);
    });
    bind("[data-ttg-gonext]", function () {
      if (!nextAction) return;
      var go = function () {
        if (nextAction.type === "boss") startBattle({ kind: "boss", region: nextAction.region });
        else startLearn(nextAction.node);
      };
      /* Mốc kế khóa Premium: hiện đúng cổng Premium như khi bấm
         cấp/mốc trên bản đồ, không vào lậu. */
      if (premiumLocked) {
        if (typeof window.checkPremiumAccess === "function") {
          window.checkPremiumAccess(S.level).then(function (ok) { if (ok) { S.premium = true; go(); } });
        } else toast("🔒 HSK " + S.level + " là nội dung Premium.");
        return;
      }
      go();
    });
  }

  /* ---------------- thách đấu tính giờ ---------------- */
  function startChallenge() {
    var level = S.level;
    var entry = pathEntry(level);
    var poolSize = Math.max(NODE_SIZE, Math.min(levelWords(level).length, entry.index));
    var pool = levelWords(level).slice(0, poolSize);
    S.challenge = {
      pool: pool, score: 0, right: 0, wrong: 0, streak: 0,
      endsAt: Date.now() + 60000, locked: false, done: false, current: null
    };
    S.view = "challenge";
    clearTimers();
    paintHud();
    var scroll = document.getElementById("ttgScroll");
    scroll.innerHTML =
      '<div class="ttg-battle"><div class="ttg-battle-top">' +
      '<span class="ttg-pill">⏱️ Thách đấu 60 giây · HSK ' + level + "</span>" +
      '<div class="ttg-timer-track"><div class="ttg-timer-fill" id="ttgChTimer" style="width:100%"></div></div>' +
      '<span class="ttg-pill">🏅 <b id="ttgChScore">0</b></span>' +
      '<button type="button" class="ttg-hud-btn" data-ttg-quit>🏳️ Dừng</button></div>' +
      '<p style="text-align:center;color:#C4B5FD;font-weight:800;margin:4px 0 0">Trả lời càng nhiều càng tốt! Đúng liên tiếp được cộng điểm chuỗi 🔥</p>' +
      '<div class="ttg-qcard" id="ttgQCard"></div></div>';
    scroll.scrollTop = 0;
    $("[data-ttg-quit]", scroll).addEventListener("click", function () { finishChallenge(); });
    var tick = setInterval(function () {
      var left = S.challenge.endsAt - Date.now();
      var fill = document.getElementById("ttgChTimer");
      if (fill) {
        fill.style.width = Math.max(0, left / 600) + "%";
        fill.classList.toggle("ttg-low", left < 10000);
      }
      if (left <= 0) finishChallenge();
    }, 100);
    S.timers.push(tick);
    nextChallengeQuestion();
  }
  function nextChallengeQuestion() {
    var C = S.challenge;
    if (C.done) return;
    var word = C.pool[Math.floor(Math.random() * C.pool.length)];
    var kinds = ["meaning", "hanzi", "pinyin"];
    var q = makeQuestion(S.level, word, kinds[Math.floor(Math.random() * kinds.length)]);
    C.current = q;
    C.locked = false;
    var card = document.getElementById("ttgQCard");
    if (!card) return;
    card.innerHTML = promptHtml(q) +
      '<div class="ttg-opts">' + q.options.map(function (o, i) {
        var inner = q.kind === "hanzi" ? '<span class="ttg-opt-hanzi">' + esc(o.text) + "</span>" : esc(o.text);
        return '<button type="button" class="ttg-opt" data-ttg-opt="' + i + '">' + inner + "</button>";
      }).join("") + "</div>" +
      '<div class="ttg-feedback" id="ttgFeedback"></div>';
    Array.prototype.forEach.call(card.querySelectorAll("[data-ttg-opt]"), function (btn) {
      btn.addEventListener("click", function () {
        if (C.locked || C.done) return;
        C.locked = true;
        var chosen = q.options[Number(btn.getAttribute("data-ttg-opt"))];
        var feedback = document.getElementById("ttgFeedback");
        Array.prototype.forEach.call(card.querySelectorAll("[data-ttg-opt]"), function (b, i) {
          b.disabled = true;
          if (q.options[i].right) b.classList.add("ttg-right");
          else if (b === btn) b.classList.add("ttg-wrong");
        });
        if (chosen.right) {
          C.right += 1; C.streak += 1;
          C.score += 100 + Math.min(90, (C.streak - 1) * 10);
          sfxCorrect();
          if (feedback) { feedback.className = "ttg-feedback ttg-good"; feedback.textContent = "🎯 Đúng!" + (C.streak >= 3 ? " 🔥 Chuỗi " + C.streak + " câu!" : ""); }
        } else {
          C.wrong += 1; C.streak = 0;
          sfxWrong();
          if (feedback) { feedback.className = "ttg-feedback ttg-bad"; feedback.textContent = "Đáp án: " + q.word.h + " (" + q.word.p + ") — " + q.word.m; }
        }
        var sc = document.getElementById("ttgChScore");
        if (sc) sc.textContent = C.score.toLocaleString("vi-VN");
        var t = setTimeout(nextChallengeQuestion, chosen.right ? 420 : 1050);
        S.timers.push(t);
      });
    });
  }
  function finishChallenge() {
    var C = S.challenge;
    if (!C || C.done) return;
    C.done = true;
    clearTimers();
    var g = gameLevel(S.level);
    var isBest = C.score > (Number(g.challengeBest) || 0);
    if (isBest) {
      g.challengeBest = C.score;
      saveGameLevel(S.level, g);
      pushGameLevel(S.level);
    }
    S.view = "result";
    var scroll = document.getElementById("ttgScroll");
    scroll.innerHTML =
      '<div class="ttg-view ttg-view-plain"><div class="ttg-card" style="text-align:center">' +
      '<img class="ttg-result-mascot" src="' + MASCOT_CHEER + '" alt="Bé Rái Cá" />' +
      '<h2 class="ttg-view-title">⏱️ Hết giờ thách đấu!</h2>' +
      '<p class="ttg-view-sub">' + (isBest && C.score > 0 ? "🎉 Kỷ lục mới của bạn ở HSK " + S.level + "!" : "Bé Rái Cá tin lần sau bạn còn nhanh hơn nữa!") + "</p>" +
      '<div class="ttg-score-rows">' +
      "<div><span>🎯 Câu đúng</span><b>" + C.right + " câu</b></div>" +
      "<div><span>💥 Câu sai</span><b>" + C.wrong + " câu</b></div>" +
      '<div class="ttg-total"><span>🏅 Điểm thách đấu</span><b>' + C.score.toLocaleString("vi-VN") + " điểm</b></div>" +
      "<div><span>👑 Kỷ lục cá nhân HSK " + S.level + "</span><b>" + (Number(g.challengeBest) || 0).toLocaleString("vi-VN") + " điểm</b></div>" +
      "</div>" +
      '<div class="ttg-btnrow">' +
      '<button type="button" class="ttg-btn ttg-btn-battle" data-ttg-again>⏱️ Thách đấu lại</button>' +
      '<button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-backmap>🗺️ Về bản đồ</button>' +
      "</div></div></div>";
    scroll.scrollTop = 0;
    if (C.score > 0) { confetti(); sfxWin(); }
    $("[data-ttg-again]", scroll).addEventListener("click", startChallenge);
    $("[data-ttg-backmap]", scroll).addEventListener("click", function () { renderMap(true); });
  }

  /* ---------------- bảng xếp hạng game show ----------------
     Nút 🏆 trong game = bảng GAME từng cột mốc (Anh Huy 2026-12-12),
     không còn dùng bảng thành tích học tập. Chọn cấp + cột mốc để
     xem bảng vàng của mốc đó, kèm các mốc đang nóng nhất. */
  function renderBoard() {
    S.view = "board";
    clearTimers();
    paintHud();
    var level = S.level;
    var entry = pathEntry(level);
    var g = gameLevel(level);
    var nodesDone = Object.keys(g.nodes).filter(function (k) { return Number(g.nodes[k].stars) > 0; }).length;
    var cur = Math.min(currentNode(level), nodeCount(level) - 1);
    var scroll = document.getElementById("ttgScroll");
    var levelOpts = "";
    for (var lv = 1; lv <= 9; lv++) {
      levelOpts += '<option value="' + lv + '"' + (lv === level ? " selected" : "") + ">HSK " + lv + "</option>";
    }
    scroll.innerHTML =
      '<div class="ttg-view ttg-view-plain">' +
      '<h2 class="ttg-view-title">🏆 Bảng vàng chinh phục</h2>' +
      '<p class="ttg-view-sub">Mỗi cột mốc là một bảng xếp hạng riêng: điểm trận đấu, thời gian và EXP. Ai điểm cao hơn, nhanh hơn sẽ đội vương miện KING 👑!</p>' +
      '<div class="ttg-my-stats">' +
      '<div class="ttg-my-stat"><b>⭐ ' + totalStars(level) + "</b><small>Tổng sao HSK " + level + "</small></div>" +
      '<div class="ttg-my-stat"><b>' + nodesDone + "/" + nodeCount(level) + "</b><small>Cột mốc đã thắng</small></div>" +
      '<div class="ttg-my-stat"><b>' + totalBestScore(level).toLocaleString("vi-VN") + "</b><small>Điểm chinh phục</small></div>" +
      '<div class="ttg-my-stat"><b>' + entry.xp.toLocaleString("vi-VN") + "</b><small>EXP cần cù</small></div>" +
      "</div>" +
      '<div class="ttg-board-picker">' +
      '<label>Cấp <select id="ttgBoardLevel">' + levelOpts + "</select></label>" +
      '<label>Cột mốc <select id="ttgBoardNode"></select></label>' +
      "</div>" +
      '<div id="ttgBoardList"><div class="ttg-board-empty">Đang tải bảng xếp hạng…</div></div>' +
      '<h3 class="ttg-board-hot-title">🔥 Cột mốc đang nóng nhất</h3>' +
      '<div id="ttgBoardHot"><div class="ttg-board-empty">Đang tải…</div></div>' +
      '<div class="ttg-btnrow" style="max-width:640px;margin-left:auto;margin-right:auto">' +
      '<button type="button" class="ttg-btn ttg-btn-ghost" data-ttg-backmap>🗺️ Về bản đồ</button></div></div>';
    scroll.scrollTop = 0;
    $("[data-ttg-backmap]", scroll).addEventListener("click", function () { renderMap(true); });
    var levelSel = document.getElementById("ttgBoardLevel");
    var nodeSel = document.getElementById("ttgBoardNode");
    var list = document.getElementById("ttgBoardList");
    function fillNodeOptions(lv, pick) {
      var count = nodeCount(lv);
      var opts = "";
      for (var k = 0; k < count; k++) {
        opts += '<option value="node:' + k + '">⚔️ Cột mốc ' + (k + 1) + "</option>";
        if ((k + 1) % REGION_NODES === 0 || k === count - 1) {
          var r = Math.floor(k / REGION_NODES);
          opts += '<option value="boss:' + r + '">👑 Cổng Boss vùng ' + (r + 1) + "</option>";
        }
      }
      nodeSel.innerHTML = opts;
      if (pick) nodeSel.value = pick;
    }
    function loadPicked() {
      var parts = String(nodeSel.value || "node:0").split(":");
      loadNodeBoard(list, Number(levelSel.value), parts[0], Number(parts[1]), BOARD_LIMIT);
    }
    fillNodeOptions(level, "node:" + cur);
    loadPicked();
    levelSel.addEventListener("change", function () {
      fillNodeOptions(Number(levelSel.value), "node:0");
      loadPicked();
    });
    nodeSel.addEventListener("change", loadPicked);
    var hot = document.getElementById("ttgBoardHot");
    if (window.ttcApi && typeof window.ttcApi.gameHotBoards === "function") {
      window.ttcApi.gameHotBoards().then(function (data) {
        var rows = (data && data.rows) || [];
        if (!rows.length) {
          hot.innerHTML = '<div class="ttg-board-empty">Chưa có trận đấu nào được ghi danh. Hãy là người đầu tiên ghi tên lên bảng vàng! 🦦</div>';
          return;
        }
        hot.innerHTML = '<div class="ttg-board-list">' + rows.map(function (row) {
          var label = row.kind === "boss"
            ? "👑 Cổng Boss vùng " + (row.node_index + 1)
            : "⚔️ Cột mốc " + (row.node_index + 1);
          return '<button type="button" class="ttg-board-row ttg-hot-row" data-hot="' +
            row.level + ":" + row.kind + ":" + row.node_index + '">' +
            '<span class="ttg-board-rank">🔥</span>' +
            '<span class="ttg-board-name">HSK ' + row.level + " · " + label +
            "<small>" + row.players + " nhà chinh phục</small></span>" +
            '<span class="ttg-board-nums">' + Number(row.top_score).toLocaleString("vi-VN") +
            " điểm<small>điểm cao nhất</small></span></button>";
        }).join("") + "</div>";
        Array.prototype.forEach.call(hot.querySelectorAll("[data-hot]"), function (btn) {
          btn.addEventListener("click", function () {
            var p = btn.getAttribute("data-hot").split(":");
            levelSel.value = p[0];
            fillNodeOptions(Number(p[0]), p[1] + ":" + p[2]);
            loadPicked();
            scroll.scrollTop = 0;
          });
        });
      }).catch(function () {
        hot.innerHTML = '<div class="ttg-board-empty">Chưa tải được các mốc nóng lúc này.</div>';
      });
    } else {
      hot.innerHTML = '<div class="ttg-board-empty">Chưa tải được các mốc nóng lúc này.</div>';
    }
  }

  /* ---------------- nút game ở trang chủ ---------------- */
  function homeProgressText() {
    var store = loadPathStore();
    var level = Number(store.activeLevel) || 1;
    if (!uid()) return "Bản đồ game HSK · Học mà chơi, chơi mà thuộc";
    var cur = currentNode(level);
    var entry = pathEntry(level);
    if (entry.index >= levelWords(level).length) {
      return "HSK " + level + " đã chinh phục trọn vẹn 🏆 · ⭐ " + totalStars(level) + " sao";
    }
    return "HSK " + level + " · Cột mốc " + (cur + 1) + "/" + nodeCount(level) + " · ⭐ " + totalStars(level) + " sao";
  }
  function updateHomeTiles() {
    var txt = homeProgressText();
    var a = document.getElementById("ttgTileProg");
    if (a) a.textContent = txt;
    var b = document.getElementById("ttgHomeProg");
    if (b) b.textContent = "📍 " + txt;
  }
  function mountHomeButtons() {
    var mounted = false;
    /* Cột phải trong thẻ Khóa tự học (mobile/tablet): nút game lên trên
       cùng, đẩy Luyện thi HSK + Học theo video xuống -> cột 3 nút. */
    var tiles = document.getElementById("ttcDashTiles");
    if (tiles && !document.getElementById("ttcDashTileGame")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ttc-dash-tile ttc-dash-tile-game";
      btn.id = "ttcDashTileGame";
      btn.innerHTML =
        '<span class="ttc-dash-tile-ico">🗺️</span>' +
        '<span class="ttc-dash-tile-txt"><strong>Chinh phục từ vựng</strong>' +
        '<small id="ttgTileProg">Bản đồ game HSK</small></span>';
      btn.addEventListener("click", function () { openGame(); });
      tiles.insertBefore(btn, tiles.firstChild);
      mounted = true;
    } else if (tiles) mounted = true;
    /* Desktop: thẻ game nổi bật trên cùng cột phải */
    var side = document.querySelector(".otter2-dash-side");
    if (side && !document.getElementById("ttgHomeCard")) {
      var card = document.createElement("button");
      card.type = "button";
      card.id = "ttgHomeCard";
      card.innerHTML =
        '<span class="ttg-home-ico">🗺️</span>' +
        "<strong>Chinh phục từ vựng</strong>" +
        "<small>Bản đồ game HSK — học bài, đấu quái, nhận sao và đua bảng xếp hạng!</small>" +
        '<span class="ttg-home-prog" id="ttgHomeProg">📍 Bản đồ game HSK</span>';
      card.addEventListener("click", function () { openGame(); });
      side.insertBefore(card, side.firstChild);
    }
    updateHomeTiles();
    return mounted;
  }
  function init() {
    var tries = 0;
    var iv = setInterval(function () {
      tries += 1;
      if (mountHomeButtons() || tries > 30) clearInterval(iv);
    }, 400);
    mountHomeButtons();
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) updateHomeTiles();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.ttcOpenGameMap = openGame;
  window.ttcCloseGameMap = closeGame;
})();
