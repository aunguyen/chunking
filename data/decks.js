/*
 * CÁC BỘ CHỦ ĐỀ SOẠN SẴN
 * ------------------------------------------------------------------
 * Mỗi bộ là một danh sách cụm riêng, chọn bằng nút ở góc trên trang chủ.
 * Bộ "📚 Chunking" (cụm trong data/chunks.js + cụm bạn tự thêm) không khai báo ở đây.
 *
 * window.DECKS : thông tin bộ — id, emoji, name (tên đầy đủ), short (tên ngắn ở thanh trên),
 *                topic (chủ đề gợi ý khi nhờ Claude soạn cụm mới cho bộ này)
 * Cụm của bộ có thêm trường  deck: "<id bộ>"  — các trường khác giống data/chunks.js
 */

window.DECKS = [
  { id: "kid", emoji: "👶", name: "Nói chuyện với con", short: "Với con",
    topic: "mẹ (Mommy) nói chuyện hằng ngày với con gái 2 tuổi: ăn, ngủ, tắm, mặc đồ, đi chơi, dọn dẹp, dỗ con" },
  { id: "work", emoji: "💼", name: "Công việc & phỏng vấn", short: "Công việc",
    topic: "công việc Hành chính – Nhân sự, trả lời phỏng vấn vị trí Trưởng phòng Hành chính – Nhân sự" }
];

window.CHUNKS = (window.CHUNKS || []).concat([
  // =================================================================
  // 👶 NÓI CHUYỆN VỚI CON
  // =================================================================
  {
    id: "kid-its-time-for", deck: "kid",
    chunk: "it's time for ...",
    meaning: "đến giờ … rồi",
    structure: "It's time for + N  ·  It's time to + V",
    match: ["(?:it(?:\\s+is|'s)\\s+)?time\\s+(?:for|to)"],
    sentences: [
      { level: "B1", vi: "Đến giờ tắm rồi con.",
        en: ["It's time for your bath.", "It's time for a bath.", "It's time to take a bath."] },
      { level: "B1", vi: "Đến giờ đi ngủ rồi, con yêu.",
        en: ["It's time for bed, sweetie.", "It's time to go to bed, sweetie.", "It's time for bed, honey."] },
      { level: "B1", vi: "Đến giờ ăn sáng rồi.",
        en: ["It's time for breakfast.", "It's time to have breakfast.", "It's time to eat breakfast."] },
      { level: "B1", vi: "Đến giờ đánh răng rồi con.",
        en: ["It's time to brush your teeth."] },
      { level: "B1", vi: "Đến giờ về nhà rồi.",
        en: ["It's time to go home.", "It's time to head home."] },

      { level: "B2", vi: "Đến giờ cất đồ chơi rồi, mình cùng dọn dẹp nhé.",
        en: ["It's time to put your toys away. Let's clean up together.", "It's time to put the toys away. Let's tidy up together."] },
      { level: "B2", vi: "Đến giờ ngủ trưa rồi, con nằm xuống với mẹ nhé.",
        en: ["It's time for your nap. Lie down with Mommy, okay?", "It's time for a nap. Come and lie down with Mommy.", "It's time to take a nap. Lie down with Mommy, okay?"] },
      { level: "B2", vi: "Con chơi thêm năm phút nữa thôi, rồi đến giờ đi tắm đấy.",
        en: ["You can play for five more minutes, then it's time for your bath.", "Five more minutes, and then it's time for your bath.", "Just five more minutes, then it's time to take a bath."] },
      { level: "B2", vi: "Đến giờ đi học rồi, con chào ông bà đi.",
        en: ["It's time to go to school. Say goodbye to Grandma and Grandpa.", "It's time to go to school. Say bye-bye to Grandma and Grandpa."] },
      { level: "B2", vi: "Trời tối rồi, đến giờ mình vào nhà thôi con.",
        en: ["It's getting dark. It's time to go inside.", "It's getting dark, so it's time to go inside.", "It's dark now. It's time to go inside."] }
    ]
  },

  {
    id: "kid-lets", deck: "kid",
    chunk: "let's ...",
    meaning: "mình cùng … nhé (rủ con cùng làm)",
    structure: "Let's + V",
    sentences: [
      { level: "B1", vi: "Mình cùng mang giày vào nhé.",
        en: ["Let's put your shoes on.", "Let's put on your shoes."] },
      { level: "B1", vi: "Mình cùng đọc sách nhé.",
        en: ["Let's read a book.", "Let's read a book together.", "Let's read a story."] },
      { level: "B1", vi: "Mình cùng rửa tay nhé.",
        en: ["Let's wash our hands.", "Let's wash your hands."] },
      { level: "B1", vi: "Mình ra công viên chơi nhé.",
        en: ["Let's go to the park.", "Let's go play in the park.", "Let's go and play at the park."] },
      { level: "B1", vi: "Mình cùng hát một bài nhé.",
        en: ["Let's sing a song.", "Let's sing a song together."] },

      { level: "B2", vi: "Mình cùng đếm từ một đến mười nhé.",
        en: ["Let's count from one to ten.", "Let's count from one to ten together.", "Let's count to ten together."] },
      { level: "B2", vi: "Mình thử lại lần nữa nhé, con làm được mà.",
        en: ["Let's try again. You can do it!", "Let's try one more time. You can do it!"] },
      { level: "B2", vi: "Mình đi xem ông bà đang làm gì nhé.",
        en: ["Let's go and see what Grandma and Grandpa are doing.", "Let's go see what Grandma and Grandpa are doing."],
        parts: [["Mình đi xem", "Let's go and see"], ["ông bà đang làm gì nhé", "what Grandma and Grandpa are doing."]] },
      { level: "B2", vi: "Mình nói nhỏ thôi nhé, em bé đang ngủ.",
        en: ["Let's be quiet. The baby is sleeping.", "Let's talk quietly. The baby is sleeping."] },
      { level: "B2", vi: "Mình cùng làm thiệp tặng bà nhé, chắc bà sẽ vui lắm.",
        en: ["Let's make a card for Grandma. She'll be so happy.", "Let's make Grandma a card. She'll be so happy.", "Let's make a card for Grandma. She will be very happy."] }
    ]
  },

  {
    id: "kid-do-you-want-or", deck: "kid",
    chunk: "do you want ... or ...",
    meaning: "con muốn … hay …? (cho con chọn)",
    structure: "Do you want + N / to V + or + N / to V?",
    sentences: [
      { level: "B1", vi: "Con muốn uống sữa hay nước?",
        en: ["Do you want milk or water?", "Do you want some milk or water?", "Do you want to drink milk or water?"] },
      { level: "B1", vi: "Con muốn mặc váy hồng hay váy vàng?",
        en: ["Do you want to wear the pink dress or the yellow dress?", "Do you want the pink dress or the yellow one?", "Do you want to wear the pink dress or the yellow one?"] },
      { level: "B1", vi: "Con muốn ăn chuối hay táo?",
        en: ["Do you want a banana or an apple?", "Do you want to eat a banana or an apple?"] },
      { level: "B1", vi: "Con muốn tự đi hay để mẹ bế?",
        en: ["Do you want to walk or do you want Mommy to carry you?", "Do you want to walk, or should Mommy carry you?"] },
      { level: "B1", vi: "Con muốn đọc sách này hay sách kia?",
        en: ["Do you want this book or that one?", "Do you want to read this book or that one?", "Do you want to read this book or that book?"] },

      { level: "B2", vi: "Con muốn tắm trước hay ăn tối trước?",
        en: ["Do you want to take a bath first or have dinner first?", "Do you want a bath first or dinner first?", "Do you want to have a bath first or eat dinner first?"],
        parts: [["Con muốn tắm trước", "Do you want to take a bath first"], ["hay ăn tối trước?", "or have dinner first?"]] },
      { level: "B2", vi: "Con muốn tự đánh răng hay để mẹ giúp?",
        en: ["Do you want to brush your teeth by yourself or do you want Mommy to help?", "Do you want to brush your teeth yourself, or should Mommy help you?"] },
      { level: "B2", vi: "Con muốn ra công viên hay ở nhà chơi xếp hình?",
        en: ["Do you want to go to the park or stay home and play with your blocks?", "Do you want to go to the park or stay at home and play with blocks?"],
        parts: [["Con muốn ra công viên", "Do you want to go to the park"], ["hay ở nhà", "or stay home"], ["chơi xếp hình?", "and play with your blocks?"]] },
      { level: "B2", vi: "Con muốn mẹ đọc truyện hay hát ru trước khi ngủ?",
        en: ["Do you want Mommy to read a story or sing a lullaby before bed?", "Do you want me to read you a story or sing you a lullaby before bed?"],
        parts: [["Con muốn mẹ đọc truyện", "Do you want Mommy to read a story"], ["hay hát ru", "or sing a lullaby"], ["trước khi ngủ?", "before bed?"]] },
      { level: "B2", vi: "Con muốn mang gấu bông hay búp bê sang nhà bà?",
        en: ["Do you want to bring your teddy bear or your doll to Grandma's house?", "Do you want to take your teddy bear or your doll to Grandma's?"],
        parts: [["Con muốn mang gấu bông", "Do you want to bring your teddy bear"], ["hay búp bê", "or your doll"], ["sang nhà bà?", "to Grandma's house?"]] }
    ]
  },

  {
    id: "kid-can-you-for-mommy", deck: "kid",
    chunk: "can you ... for Mommy",
    meaning: "con … giúp mẹ / cho mẹ nhé?",
    structure: "Can you + V + for Mommy?",
    sentences: [
      { level: "B1", vi: "Con lấy giúp mẹ đôi dép nhé?",
        en: ["Can you get the slippers for Mommy?", "Can you bring the slippers for Mommy?"] },
      { level: "B1", vi: "Con cầm cái này giúp mẹ nhé?",
        en: ["Can you hold this for Mommy?"] },
      { level: "B1", vi: "Con nhặt quả bóng lên giúp mẹ nhé?",
        en: ["Can you pick up the ball for Mommy?", "Can you pick the ball up for Mommy?"] },
      { level: "B1", vi: "Con mở cửa giúp mẹ nhé?",
        en: ["Can you open the door for Mommy?"] },
      { level: "B1", vi: "Con cười một cái cho mẹ xem nào?",
        en: ["Can you smile for Mommy?"] },

      { level: "B2", vi: "Con bỏ cái tã này vào thùng rác giúp mẹ nhé?",
        en: ["Can you put this diaper in the trash for Mommy?", "Can you throw this diaper in the trash for Mommy?", "Can you throw this diaper away for Mommy?"],
        parts: [["Con bỏ cái tã này", "Can you put this diaper"], ["vào thùng rác", "in the trash"], ["giúp mẹ nhé?", "for Mommy?"]] },
      { level: "B2", vi: "Con mang cuốn sách màu đỏ lại đây cho mẹ nhé?",
        en: ["Can you bring the red book over here for Mommy?", "Can you bring the red book here for Mommy?"],
        parts: [["Con mang cuốn sách màu đỏ", "Can you bring the red book"], ["lại đây cho mẹ nhé?", "over here for Mommy?"]] },
      { level: "B2", vi: "Con ngồi yên cho mẹ buộc tóc nhé?",
        en: ["Can you sit still for Mommy so I can tie your hair?", "Can you sit still for Mommy while I tie your hair?"],
        parts: [["Con ngồi yên nhé", "Can you sit still for Mommy"], ["cho mẹ buộc tóc", "so I can tie your hair?"]] },
      { level: "B2", vi: "Con cất giày lên kệ giúp mẹ được không?",
        en: ["Can you put your shoes on the shelf for Mommy?", "Can you put your shoes on the rack for Mommy?"],
        parts: [["Con cất giày", "Can you put your shoes"], ["lên kệ giúp mẹ được không?", "on the shelf for Mommy?"]] },
      { level: "B2", vi: "Con hát bài hát học ở lớp cho mẹ nghe được không?",
        en: ["Can you sing the song you learned at school for Mommy?", "Can you sing the song from school for Mommy?"],
        parts: [["Con hát bài hát", "Can you sing the song"], ["học ở lớp", "you learned at school"], ["cho mẹ nghe được không?", "for Mommy?"]] }
    ]
  },

  {
    id: "kid-be-careful", deck: "kid",
    chunk: "be careful (not to) ...",
    meaning: "cẩn thận (kẻo) …",
    structure: "Be careful + not to V / on + N / with + N",
    match: ["be\\s+careful"],
    sentences: [
      { level: "B1", vi: "Cẩn thận kẻo ngã nha con.",
        en: ["Be careful not to fall.", "Be careful, don't fall."] },
      { level: "B1", vi: "Cẩn thận, nóng đấy!",
        en: ["Be careful, it's hot!"] },
      { level: "B1", vi: "Cẩn thận ở cầu thang nhé con.",
        en: ["Be careful on the stairs."] },
      { level: "B1", vi: "Cẩn thận với con mèo nhé.",
        en: ["Be careful with the cat.", "Be careful with the kitty."] },
      { level: "B1", vi: "Cẩn thận kẻo làm đổ sữa.",
        en: ["Be careful not to spill your milk.", "Be careful not to spill the milk."] },

      { level: "B2", vi: "Cẩn thận kẻo cắn vào lưỡi nhé, con ăn chậm thôi.",
        en: ["Be careful not to bite your tongue. Eat slowly.", "Be careful not to bite your tongue. Eat more slowly."],
        parts: [["Cẩn thận kẻo cắn vào lưỡi nhé", "Be careful not to bite your tongue."], ["con ăn chậm thôi", "Eat slowly."]] },
      { level: "B2", vi: "Con cầm cốc bằng hai tay cho cẩn thận nhé.",
        en: ["Be careful and hold your cup with both hands.", "Hold your cup with both hands and be careful."],
        parts: [["Cẩn thận nhé", "Be careful"], ["con cầm cốc bằng hai tay", "and hold your cup with both hands."]] },
      { level: "B2", vi: "Cẩn thận kẻo kẹp tay vào cửa đấy con.",
        en: ["Be careful not to get your fingers caught in the door.", "Be careful not to pinch your fingers in the door."],
        parts: [["Cẩn thận kẻo", "Be careful not to"], ["kẹp tay vào cửa đấy con", "get your fingers caught in the door."]] },
      { level: "B2", vi: "Sàn nhà còn ướt, con đi cẩn thận kẻo trượt chân nhé.",
        en: ["The floor is still wet. Be careful not to slip.", "The floor is still wet, so be careful not to slip."],
        parts: [["Sàn nhà còn ướt", "The floor is still wet."], ["con đi cẩn thận kẻo trượt chân nhé", "Be careful not to slip."]] },
      { level: "B2", vi: "Khi qua đường, con nắm tay mẹ và cẩn thận nhé.",
        en: ["When we cross the street, hold Mommy's hand and be careful.", "When we cross the road, hold Mommy's hand and be careful."],
        parts: [["Khi qua đường", "When we cross the street,"], ["con nắm tay mẹ", "hold Mommy's hand"], ["và cẩn thận nhé", "and be careful."]] }
    ]
  },

  {
    id: "kid-first-then", deck: "kid",
    chunk: "first ... then ...",
    meaning: "… trước, rồi (mới) …",
    structure: "First + V …, then + V …",
    sentences: [
      { level: "B1", vi: "Mình rửa tay trước, rồi mới ăn.",
        en: ["First we wash our hands, then we eat.", "First we wash our hands, then we can eat."] },
      { level: "B1", vi: "Con mặc quần áo trước, rồi mình đi chơi.",
        en: ["First get dressed, then we can go out.", "First get dressed, then we'll go out.", "First put your clothes on, then we go out."] },
      { level: "B1", vi: "Đánh răng trước, rồi mới đọc truyện.",
        en: ["First brush your teeth, then we read a story.", "First brush your teeth, then we can read a story."] },
      { level: "B1", vi: "Ăn cơm trước, rồi mới ăn kem.",
        en: ["First eat your rice, then you can have ice cream.", "First finish your rice, then you can have ice cream."] },
      { level: "B1", vi: "Mình cất đồ chơi trước, rồi đi ngủ.",
        en: ["First we put the toys away, then we go to bed.", "First put your toys away, then we go to bed."] },

      { level: "B2", vi: "Đầu tiên mình đội mũ, rồi đi giày, rồi mới ra ngoài.",
        en: ["First we put on your hat, then your shoes, and then we go outside.", "First your hat, then your shoes, then we go outside."] },
      { level: "B2", vi: "Con uống hết sữa trước, rồi mẹ sẽ đọc truyện cho con nghe.",
        en: ["First finish your milk, then Mommy will read you a story.", "First drink all your milk, then Mommy will read you a story."] },
      { level: "B2", vi: "Mình thay tã trước nhé, rồi mẹ con mình chơi tiếp.",
        en: ["First let's change your diaper, then we can keep playing.", "First we change your diaper, then we can play some more."] },
      { level: "B2", vi: "Con ngủ trưa trước đã, rồi chiều mình sang nhà bà.",
        en: ["First you take a nap, then we'll go to Grandma's this afternoon.", "First have a nap, then we'll go to Grandma's house this afternoon."] },
      { level: "B2", vi: "Mình đợi đèn xanh trước, rồi mới qua đường.",
        en: ["First we wait for the green light, then we cross the street.", "First we wait for the light to turn green, then we cross the road."] }
    ]
  },

  {
    id: "kid-good-job", deck: "kid",
    chunk: "good job ...",
    meaning: "con giỏi quá, … (khen con)",
    structure: "Good job + V-ing!",
    sentences: [
      { level: "B1", vi: "Con giỏi quá, ăn hết rau rồi!",
        en: ["Good job eating all your veggies!", "Good job eating all your vegetables!"] },
      { level: "B1", vi: "Giỏi lắm, con tự đi giày được rồi!",
        en: ["Good job putting on your shoes by yourself!", "Good job putting your shoes on by yourself!", "Good job putting your shoes on all by yourself!"] },
      { level: "B1", vi: "Giỏi quá, con dọn đồ chơi rồi!",
        en: ["Good job cleaning up your toys!", "Good job putting your toys away!", "Good job tidying up your toys!"] },
      { level: "B1", vi: "Con giỏi quá, biết nói cảm ơn rồi!",
        en: ["Good job saying thank you!", "Good job saying thanks!"] },
      { level: "B1", vi: "Giỏi lắm, con ngồi yên được rồi!",
        en: ["Good job sitting still!"] },

      { level: "B2", vi: "Giỏi quá, con chia đồ chơi cho bạn rồi, mẹ tự hào về con lắm!",
        en: ["Good job sharing your toys with your friend! Mommy is so proud of you!", "Good job sharing your toys with your friend! I'm so proud of you!"] },
      { level: "B2", vi: "Con giỏi quá, tự đi bô rồi!",
        en: ["Good job using the potty by yourself!", "Good job using the potty all by yourself!", "Good job going potty by yourself!"] },
      { level: "B2", vi: "Giỏi lắm, con biết đợi đến lượt mình rồi, ngoan quá!",
        en: ["Good job waiting for your turn! What a good girl!", "Good job waiting your turn! You're such a good girl!"],
        parts: [["Giỏi lắm, con biết đợi đến lượt mình rồi", "Good job waiting for your turn!"], ["ngoan quá!", "What a good girl!"]] },
      { level: "B2", vi: "Con giỏi quá, ngủ một mạch cả đêm luôn!",
        en: ["Good job sleeping through the night!", "Good job sleeping all night long!"] },
      { level: "B2", vi: "Giỏi quá, con nhớ rửa tay trước khi ăn rồi!",
        en: ["Good job remembering to wash your hands before eating!", "Good job remembering to wash your hands before you eat!"],
        parts: [["Giỏi quá, con nhớ rửa tay", "Good job remembering to wash your hands"], ["trước khi ăn rồi!", "before eating!"]] }
    ]
  },

  {
    id: "kid-put-away", deck: "kid",
    chunk: "put ... away",
    meaning: "cất … đi (về chỗ cũ)",
    structure: "put + N + away  ·  put away + N",
    sentences: [
      { level: "B1", vi: "Con cất đồ chơi đi nhé.",
        en: ["Put your toys away, please.", "Please put your toys away.", "Put away your toys, please."] },
      { level: "B1", vi: "Mình cất sách lên kệ nhé.",
        en: ["Let's put the books away on the shelf.", "Let's put your books away on the shelf."] },
      { level: "B1", vi: "Con cất bút màu vào hộp đi.",
        en: ["Put your crayons away in the box.", "Put the crayons away in the box."] },
      { level: "B1", vi: "Mẹ cất điện thoại rồi, giờ mình chơi nhé.",
        en: ["Mommy put the phone away. Now let's play!", "I put my phone away. Now let's play!"] },
      { level: "B1", vi: "Mình cất áo khoác đi nhé.",
        en: ["Let's put your jacket away.", "Let's put away your jacket."] },

      { level: "B2", vi: "Nếu con không cất đồ chơi đi, ai đó có thể giẫm phải và bị đau đấy.",
        en: ["If you don't put your toys away, someone could step on them and get hurt.", "If you don't put your toys away, someone might step on them and get hurt."] },
      { level: "B2", vi: "Mình cất hết đồ chơi đi trước khi ông bà sang chơi nhé.",
        en: ["Let's put all the toys away before Grandma and Grandpa come over.", "Let's put away all the toys before Grandma and Grandpa come over."] },
      { level: "B2", vi: "Con giúp mẹ cất quần áo vào tủ được không?",
        en: ["Can you help Mommy put the clothes away in the closet?", "Can you help me put the clothes away in the closet?", "Can you help Mommy put away the clothes in the closet?"],
        parts: [["Con giúp mẹ", "Can you help Mommy"], ["cất quần áo vào tủ được không?", "put the clothes away in the closet?"]] },
      { level: "B2", vi: "Chơi xong món nào thì cất món đó đi rồi mới lấy món khác nhé.",
        en: ["When you finish playing with a toy, put it away before you take out another one.", "Put one toy away before you take out another one."] },
      { level: "B2", vi: "Mẹ cất kéo đi rồi, vì kéo không phải đồ chơi đâu con.",
        en: ["Mommy put the scissors away because scissors are not toys.", "I put the scissors away because scissors aren't toys."] }
    ]
  },

  {
    id: "kid-its-okay-to", deck: "kid",
    chunk: "it's okay to ...",
    meaning: "… cũng không sao đâu (trấn an con)",
    structure: "It's okay to + V",
    sentences: [
      { level: "B1", vi: "Con khóc cũng không sao, có mẹ đây.",
        en: ["It's okay to cry. Mommy's here.", "It's okay to cry. Mommy is here."] },
      { level: "B1", vi: "Con sợ cũng không sao đâu.",
        en: ["It's okay to be scared.", "It's okay to feel scared."] },
      { level: "B1", vi: "Làm đổ cũng không sao, mình lau là được.",
        en: ["It's okay to spill. We can clean it up.", "It's okay to spill. We can wipe it up."] },
      { level: "B1", vi: "Con buồn cũng không sao đâu.",
        en: ["It's okay to be sad.", "It's okay to feel sad."] },
      { level: "B1", vi: "Con nói “không” cũng được mà.",
        en: ["It's okay to say no."] },

      { level: "B2", vi: "Con tức giận cũng không sao, nhưng mình không được đánh bạn nhé.",
        en: ["It's okay to be angry, but we don't hit our friends.", "It's okay to feel angry, but we don't hit our friends."] },
      { level: "B2", vi: "Làm sai cũng không sao, mình thử lại là được.",
        en: ["It's okay to make mistakes. We can just try again.", "It's okay to make mistakes. We can try again."] },
      { level: "B2", vi: "Con nhớ mẹ cũng không sao, chiều mẹ sẽ đón con về.",
        en: ["It's okay to miss Mommy. I'll pick you up this afternoon.", "It's okay to miss Mommy. Mommy will pick you up this afternoon."] },
      { level: "B2", vi: "Nếu con không làm được thì nhờ mẹ giúp cũng được nhé.",
        en: ["If you can't do it, it's okay to ask Mommy for help.", "It's okay to ask Mommy for help if you can't do it."] },
      { level: "B2", vi: "Ngã một chút cũng không sao, con đứng dậy rồi đi tiếp nhé.",
        en: ["It's okay to fall. Just get back up and keep going.", "It's okay to fall. Just get up and keep walking."] }
    ]
  },

  {
    id: "kid-can-you-say", deck: "kid",
    chunk: "can you say ...",
    meaning: "con nói … được không? (dạy con nói)",
    structure: "Can you say + từ / câu?",
    sentences: [
      { level: "B1", vi: "Con nói “cảm ơn” được không?",
        en: ["Can you say thank you?"] },
      { level: "B1", vi: "Con chào cô giáo đi nào?",
        en: ["Can you say hello to your teacher?", "Can you say hi to your teacher?"] },
      { level: "B1", vi: "Con chào tạm biệt bà đi nào?",
        en: ["Can you say bye-bye to Grandma?", "Can you say goodbye to Grandma?", "Can you say bye to Grandma?"] },
      { level: "B1", vi: "Con nói “xin lỗi” với bạn được không?",
        en: ["Can you say sorry to your friend?"] },
      { level: "B1", vi: "Con nói “quả táo” bằng tiếng Anh được không?",
        en: ["Can you say apple in English?"] },

      { level: "B2", vi: "Con nói “Mẹ ơi, con muốn uống nước” được không?",
        en: ["Can you say, Mommy, I want some water?", "Can you say, Mommy, I want water?"] },
      { level: "B2", vi: "Thay vì khóc, con nói “giúp con với” được không?",
        en: ["Instead of crying, can you say help me, please?", "Instead of crying, can you say please help me?"] },
      { level: "B2", vi: "Bạn cho con mượn đồ chơi rồi, con nói “cảm ơn” được không?",
        en: ["Your friend shared her toy with you. Can you say thank you?", "Your friend shared his toy with you. Can you say thank you?"] },
      { level: "B2", vi: "Con nói lại chậm chậm cho mẹ nghe được không?",
        en: ["Can you say that again slowly for Mommy?", "Can you say it again slowly for Mommy?"] },
      { level: "B2", vi: "Muốn ăn bánh thì con phải nói “làm ơn” trước, con nói được không?",
        en: ["If you want a cookie, you need to say please first. Can you say please?", "If you want a cookie, say please first. Can you say please?"] }
    ]
  },

  // =================================================================
  // 💼 CÔNG VIỆC & PHỎNG VẤN (Trưởng phòng Hành chính – Nhân sự)
  // =================================================================
  {
    id: "work-be-responsible-for", deck: "work",
    chunk: "be responsible for ...",
    meaning: "chịu trách nhiệm / phụ trách …",
    structure: "be responsible for + N / V-ing",
    match: ["responsible\\s+for"],  // nhận cả "I'm also responsible for", "I was once responsible for"
    sentences: [
      { level: "B1", vi: "Tôi phụ trách tuyển dụng và hội nhập nhân viên mới.",
        en: ["I'm responsible for recruiting and onboarding new employees.", "I'm responsible for recruitment and onboarding new employees.", "I am responsible for recruitment and onboarding."] },
      { level: "B1", vi: "Tôi phụ trách tính lương và phúc lợi cho hơn 200 nhân viên.",
        en: ["I'm responsible for payroll and benefits for more than 200 employees.", "I am responsible for payroll and benefits for over 200 employees."],
        parts: [["Tôi phụ trách tính lương và phúc lợi", "I'm responsible for payroll and benefits"], ["cho hơn 200 nhân viên", "for more than 200 employees."]] },
      { level: "B1", vi: "Phòng hành chính chịu trách nhiệm quản lý văn phòng và tài sản công ty.",
        en: ["The admin department is responsible for managing the office and company assets.", "The administration department is responsible for managing the office and the company's assets."],
        parts: [["Phòng hành chính chịu trách nhiệm", "The admin department is responsible for"], ["quản lý văn phòng và tài sản công ty", "managing the office and company assets."]] },
      { level: "B1", vi: "Ở công ty cũ, tôi phụ trách đào tạo nhân viên.",
        en: ["At my previous company, I was responsible for training staff.", "At my old company, I was responsible for training employees.", "At my previous company, I was responsible for staff training."] },
      { level: "B1", vi: "Ai chịu trách nhiệm việc này?",
        en: ["Who is responsible for this?"] },

      { level: "B2", vi: "Ở vị trí hiện tại, tôi chịu trách nhiệm toàn bộ quy trình tuyển dụng, từ đăng tin đến phỏng vấn.",
        en: ["In my current role, I'm responsible for the whole recruitment process, from posting jobs to interviewing.", "In my current position, I am responsible for the entire recruitment process, from job posting to interviews."] },
      { level: "B2", vi: "Ở vai trò trưởng phòng, tôi sẽ chịu trách nhiệm xây dựng chính sách nhân sự và đảm bảo tuân thủ luật lao động.",
        en: ["As the manager, I would be responsible for building HR policies and making sure we comply with labor law.", "As head of the department, I would be responsible for developing HR policies and ensuring compliance with labor law."],
        parts: [["Ở vai trò trưởng phòng", "As the manager,"], ["tôi sẽ chịu trách nhiệm xây dựng chính sách nhân sự", "I would be responsible for building HR policies"], ["và đảm bảo tuân thủ luật lao động", "and making sure we comply with labor law."]] },
      { level: "B2", vi: "Tôi cũng chịu trách nhiệm quản lý ngân sách hành chính hằng năm khoảng hai tỷ đồng.",
        en: ["I'm also responsible for managing an annual admin budget of about two billion dong.", "I am also responsible for managing the annual administrative budget of around two billion VND."],
        parts: [["Tôi cũng chịu trách nhiệm", "I'm also responsible for"], ["quản lý ngân sách hành chính hằng năm", "managing an annual admin budget"], ["khoảng hai tỷ đồng", "of about two billion dong"]] },
      { level: "B2", vi: "Mỗi trưởng bộ phận chịu trách nhiệm đánh giá hiệu quả công việc của nhóm mình.",
        en: ["Each department head is responsible for evaluating their team's performance.", "Every department head is responsible for evaluating the performance of their team."],
        parts: [["Mỗi trưởng bộ phận chịu trách nhiệm", "Each department head is responsible for"], ["đánh giá hiệu quả công việc của nhóm mình", "evaluating their team's performance."]] },
      { level: "B2", vi: "Tôi từng chịu trách nhiệm điều phối việc chuyển văn phòng cho hơn 150 nhân viên.",
        en: ["I was responsible for coordinating the office move for more than 150 employees.", "I was once responsible for coordinating an office relocation for over 150 employees."],
        parts: [["Tôi từng chịu trách nhiệm", "I was responsible for"], ["điều phối việc chuyển văn phòng", "coordinating the office move"], ["cho hơn 150 nhân viên", "for more than 150 employees"]] }
    ]
  },

  {
    id: "work-years-of-experience-in", deck: "work",
    chunk: "... years of experience in ...",
    meaning: "… năm kinh nghiệm về …",
    structure: "have + số + years of experience in + N / V-ing",
    sentences: [
      { level: "B1", vi: "Tôi có 8 năm kinh nghiệm làm nhân sự.",
        en: ["I have eight years of experience in HR.", "I have 8 years of experience in HR.", "I have eight years of experience in human resources."] },
      { level: "B1", vi: "Tôi có 5 năm kinh nghiệm về tuyển dụng.",
        en: ["I have five years of experience in recruitment.", "I have 5 years of experience in recruitment.", "I have five years of experience in recruiting."] },
      { level: "B1", vi: "Chị ấy có 3 năm kinh nghiệm về hành chính văn phòng.",
        en: ["She has three years of experience in office administration.", "She has 3 years of experience in office administration."],
        parts: [["Chị ấy có 3 năm kinh nghiệm về", "She has three years of experience in"], ["hành chính văn phòng", "office administration."]] },
      { level: "B1", vi: "Ứng viên này có 2 năm kinh nghiệm về tính lương.",
        en: ["This candidate has two years of experience in payroll.", "This candidate has 2 years of experience in payroll."],
        parts: [["Ứng viên này có 2 năm kinh nghiệm về", "This candidate has two years of experience in"], ["tính lương", "payroll."]] },
      { level: "B1", vi: "Vị trí này yêu cầu ít nhất 5 năm kinh nghiệm về quản lý nhân sự.",
        en: ["This position requires at least five years of experience in HR management.", "This position requires at least 5 years of experience in HR management.", "This role requires at least five years of experience in HR management."],
        parts: [["Vị trí này yêu cầu", "This position requires"], ["ít nhất 5 năm kinh nghiệm về quản lý nhân sự", "at least five years of experience in HR management."]] },

      { level: "B2", vi: "Tôi có hơn 10 năm kinh nghiệm về nhân sự, trong đó 4 năm ở vị trí quản lý.",
        en: ["I have more than ten years of experience in HR, including four years in a management role.", "I have over 10 years of experience in HR, including 4 years in a management position."] },
      { level: "B2", vi: "Nhờ nhiều năm kinh nghiệm về quan hệ lao động, tôi xử lý tranh chấp khá bình tĩnh.",
        en: ["Thanks to many years of experience in employee relations, I handle disputes quite calmly.", "Thanks to many years of experience in labor relations, I can handle disputes calmly."] },
      { level: "B2", vi: "Tôi có 6 năm kinh nghiệm về hành chính, bao gồm quản lý cơ sở vật chất và làm việc với nhà cung cấp.",
        en: ["I have six years of experience in administration, including facility management and working with suppliers.", "I have 6 years of experience in administration, including managing facilities and working with vendors."] },
      { level: "B2", vi: "Chúng tôi đang tìm một người có ít nhất 7 năm kinh nghiệm về hành chính – nhân sự.",
        en: ["We are looking for someone with at least seven years of experience in HR and administration.", "We're looking for someone with at least 7 years of experience in HR and admin."],
        parts: [["Chúng tôi đang tìm một người", "We are looking for someone"], ["có ít nhất 7 năm kinh nghiệm về hành chính – nhân sự", "with at least seven years of experience in HR and administration"]] },
      { level: "B2", vi: "Tuy chỉ có 2 năm kinh nghiệm về đào tạo, tôi đã xây dựng được chương trình hội nhập cho cả công ty.",
        en: ["Although I only have two years of experience in training, I built an onboarding program for the whole company.", "Even though I only have 2 years of experience in training, I developed an onboarding program for the entire company."] }
    ]
  },

  {
    id: "work-one-of-my-strengths-is", deck: "work",
    chunk: "one of my strengths is ...",
    meaning: "một điểm mạnh của tôi là …",
    structure: "One of my strengths is + N / V-ing",
    sentences: [
      { level: "B1", vi: "Một điểm mạnh của tôi là biết lắng nghe nhân viên.",
        en: ["One of my strengths is listening to employees.", "One of my strengths is listening to staff."] },
      { level: "B1", vi: "Một điểm mạnh của tôi là làm việc có tổ chức.",
        en: ["One of my strengths is being organized.", "One of my strengths is being well organized.", "One of my strengths is that I am very organized."] },
      { level: "B1", vi: "Một điểm mạnh của tôi là giao tiếp tốt.",
        en: ["One of my strengths is good communication.", "One of my strengths is communicating well."] },
      { level: "B1", vi: "Một điểm mạnh của chị ấy là giải quyết vấn đề nhanh.",
        en: ["One of her strengths is solving problems quickly.", "One of her strengths is quick problem-solving."] },
      { level: "B1", vi: "Một điểm mạnh của tôi là giữ bình tĩnh khi bị áp lực.",
        en: ["One of my strengths is staying calm under pressure.", "One of my strengths is keeping calm under pressure."],
        parts: [["Một điểm mạnh của tôi là", "One of my strengths is"], ["giữ bình tĩnh khi bị áp lực", "staying calm under pressure."]] },

      { level: "B2", vi: "Một điểm mạnh của tôi là xây dựng sự tin tưởng với nhân viên ở mọi cấp.",
        en: ["One of my strengths is building trust with employees at all levels.", "One of my strengths is building trust with employees at every level."],
        parts: [["Một điểm mạnh của tôi là", "One of my strengths is"], ["xây dựng sự tin tưởng với nhân viên", "building trust with employees"], ["ở mọi cấp", "at all levels"]] },
      { level: "B2", vi: "Tôi nghĩ một điểm mạnh của tôi là biến chính sách phức tạp thành quy trình đơn giản, dễ hiểu.",
        en: ["I think one of my strengths is turning complex policies into simple, easy-to-understand processes.", "I think one of my strengths is turning complicated policies into simple processes that are easy to understand."],
        parts: [["Tôi nghĩ một điểm mạnh của tôi là", "I think one of my strengths is"], ["biến chính sách phức tạp", "turning complex policies"], ["thành quy trình đơn giản, dễ hiểu", "into simple, easy-to-understand processes"]] },
      { level: "B2", vi: "Một điểm mạnh của tôi là cân bằng giữa lợi ích của công ty và quyền lợi của nhân viên.",
        en: ["One of my strengths is balancing the interests of the company and the employees.", "One of my strengths is balancing the company's interests with the employees' interests."],
        parts: [["Một điểm mạnh của tôi là", "One of my strengths is"], ["cân bằng giữa lợi ích", "balancing the interests"], ["của công ty và quyền lợi của nhân viên", "of the company and the employees"]] },
      { level: "B2", vi: "Quản lý cũ của tôi thường nói một điểm mạnh của tôi là luôn hoàn thành việc đúng hạn.",
        en: ["My former manager often said that one of my strengths was always meeting deadlines.", "My previous manager used to say that one of my strengths was always finishing work on time."],
        parts: [["Quản lý cũ của tôi thường nói", "My former manager often said that"], ["một điểm mạnh của tôi là", "one of my strengths was"], ["luôn hoàn thành việc đúng hạn", "always meeting deadlines"]] },
      { level: "B2", vi: "Một điểm mạnh của tôi là dùng dữ liệu để ra quyết định về nhân sự.",
        en: ["One of my strengths is using data to make HR decisions.", "One of my strengths is making HR decisions based on data."] }
    ]
  },

  {
    id: "work-lead-a-team-of", deck: "work",
    chunk: "lead a team of ...",
    meaning: "quản lý / dẫn dắt một nhóm …",
    structure: "lead a team of + số + người",
    sentences: [
      { level: "B1", vi: "Tôi quản lý một nhóm 5 người.",
        en: ["I lead a team of five people.", "I lead a team of 5 people.", "I lead a team of five."] },
      { level: "B1", vi: "Hiện tại tôi đang quản lý một nhóm 8 nhân viên.",
        en: ["I'm currently leading a team of eight employees.", "I currently lead a team of eight employees.", "I'm currently leading a team of 8 employees."] },
      { level: "B1", vi: "Năm ngoái, tôi quản lý một nhóm 3 người tuyển dụng.",
        en: ["Last year, I led a team of three recruiters.", "Last year, I led a team of 3 recruiters."],
        parts: [["Năm ngoái", "Last year,"], ["tôi quản lý một nhóm 3 người tuyển dụng", "I led a team of three recruiters."]] },
      { level: "B1", vi: "Chị ấy quản lý một nhóm 10 người ở phòng hành chính.",
        en: ["She leads a team of ten people in the admin department.", "She leads a team of 10 people in the administration department."],
        parts: [["Chị ấy quản lý một nhóm 10 người", "She leads a team of ten people"], ["ở phòng hành chính", "in the admin department."]] },
      { level: "B1", vi: "Bạn đã bao giờ quản lý một nhóm hơn 10 người chưa?",
        en: ["Have you ever led a team of more than ten people?", "Have you ever led a team of over 10 people?"],
        parts: [["Bạn đã bao giờ", "Have you ever"], ["quản lý một nhóm hơn 10 người chưa?", "led a team of more than ten people?"]] },

      { level: "B2", vi: "Ở công ty hiện tại, tôi quản lý một nhóm 6 người phụ trách cả nhân sự lẫn hành chính.",
        en: ["At my current company, I lead a team of six people who handle both HR and admin.", "At my current company, I lead a team of 6 people covering both HR and administration."],
        parts: [["Ở công ty hiện tại", "At my current company,"], ["tôi quản lý một nhóm 6 người", "I lead a team of six people"], ["phụ trách cả nhân sự lẫn hành chính", "who handle both HR and admin."]] },
      { level: "B2", vi: "Khi quản lý một nhóm gồm nhiều thế hệ, tôi luôn điều chỉnh cách giao tiếp cho phù hợp với từng người.",
        en: ["When leading a team of people from different generations, I always adapt my communication to each person.", "When I lead a team of people from different generations, I always adjust the way I communicate to suit each person."] },
      { level: "B2", vi: "Tôi từng quản lý một nhóm 12 người trong dự án chuẩn hoá quy trình hành chính.",
        en: ["I once led a team of twelve people on a project to standardize administrative processes.", "I once led a team of 12 people on a project to standardize admin processes."],
        parts: [["Tôi từng quản lý một nhóm 12 người", "I once led a team of twelve people"], ["trong dự án", "on a project"], ["chuẩn hoá quy trình hành chính", "to standardize administrative processes"]] },
      { level: "B2", vi: "Nếu được nhận, tôi sẽ quản lý một nhóm 7 người, nên tôi muốn hiểu rõ thế mạnh của từng thành viên.",
        en: ["If I get the job, I will lead a team of seven people, so I want to understand each member's strengths.", "If I'm hired, I'll lead a team of 7 people, so I'd like to understand the strengths of each team member."] },
      { level: "B2", vi: "Tôi chưa từng quản lý một nhóm hơn 10 người, nhưng tôi đã kèm cặp rất nhiều nhân viên mới.",
        en: ["I have never led a team of more than ten people, but I have mentored many new employees.", "I've never led a team of over 10 people, but I've mentored a lot of new employees."] }
    ]
  },

  {
    id: "work-work-closely-with", deck: "work",
    chunk: "work closely with ...",
    meaning: "phối hợp chặt chẽ với …",
    structure: "work closely with + người / bộ phận",
    sentences: [
      { level: "B1", vi: "Tôi phối hợp chặt chẽ với các trưởng bộ phận.",
        en: ["I work closely with department heads.", "I work closely with the department heads.", "I work closely with heads of departments."] },
      { level: "B1", vi: "Phòng nhân sự phối hợp chặt chẽ với phòng kế toán.",
        en: ["The HR department works closely with the accounting department.", "HR works closely with accounting.", "The HR department works closely with the accounting team."],
        parts: [["Phòng nhân sự phối hợp chặt chẽ với", "The HR department works closely with"], ["phòng kế toán", "the accounting department."]] },
      { level: "B1", vi: "Chúng tôi phối hợp chặt chẽ với ban giám đốc.",
        en: ["We work closely with the board of directors.", "We work closely with senior management.", "We work closely with the management board."] },
      { level: "B1", vi: "Cô ấy phối hợp chặt chẽ với các nhà cung cấp.",
        en: ["She works closely with suppliers.", "She works closely with vendors.", "She works closely with the suppliers."] },
      { level: "B1", vi: "Tôi thích phối hợp chặt chẽ với mọi người.",
        en: ["I like working closely with people.", "I like to work closely with people.", "I enjoy working closely with people."] },

      { level: "B2", vi: "Tôi đã phối hợp chặt chẽ với đội IT để chuyển toàn bộ hồ sơ nhân sự sang hệ thống mới.",
        en: ["I worked closely with the IT team to move all HR records to the new system.", "I worked closely with the IT team to transfer all personnel records to the new system."] },
      { level: "B2", vi: "Để giảm tỷ lệ nghỉ việc, tôi phối hợp chặt chẽ với quản lý các bộ phận để tìm ra nguyên nhân.",
        en: ["To reduce turnover, I work closely with department managers to find the causes.", "To reduce staff turnover, I worked closely with department managers to find out the causes."] },
      { level: "B2", vi: "Trưởng phòng hành chính – nhân sự cần phối hợp chặt chẽ với ban giám đốc để thực hiện chiến lược công ty.",
        en: ["The HR and Admin Manager needs to work closely with senior management to carry out the company's strategy.", "An HR and Admin Manager needs to work closely with the board of directors to implement the company strategy."],
        parts: [["Trưởng phòng hành chính – nhân sự", "The HR and Admin Manager"], ["cần phối hợp chặt chẽ với ban giám đốc", "needs to work closely with senior management"], ["để thực hiện chiến lược công ty", "to carry out the company's strategy."]] },
      { level: "B2", vi: "Trong đợt tái cấu trúc, tôi phối hợp chặt chẽ với bộ phận pháp chế để đảm bảo mọi việc đúng luật.",
        en: ["During the restructuring, I worked closely with the legal team to make sure everything followed the law.", "During the restructuring, I worked closely with the legal department to ensure everything was legal."] },
      { level: "B2", vi: "Tôi phối hợp chặt chẽ với lễ tân và bảo vệ để văn phòng luôn an toàn, sạch sẽ.",
        en: ["I work closely with reception and security to keep the office safe and clean.", "I work closely with the receptionists and security guards to keep the office safe and clean."] }
    ]
  },

  {
    id: "work-make-sure", deck: "work",
    chunk: "make sure ...",
    meaning: "đảm bảo (rằng) …",
    structure: "make sure (that) + mệnh đề",
    sentences: [
      { level: "B1", vi: "Tôi đảm bảo chính sách của công ty đúng luật lao động.",
        en: ["I make sure that our company policies comply with labor law.", "I make sure our company policies follow labor law.", "I make sure the company's policies comply with labor law."],
        parts: [["Tôi đảm bảo", "I make sure that"], ["chính sách của công ty đúng luật lao động", "our company policies comply with labor law."]] },
      { level: "B1", vi: "Tôi đảm bảo nhân viên nhận lương đúng hạn.",
        en: ["I make sure employees get paid on time.", "I make sure that employees are paid on time.", "I make sure employees receive their salaries on time."] },
      { level: "B1", vi: "Hãy đảm bảo mọi người đều biết lịch họp.",
        en: ["Please make sure everyone knows the meeting schedule.", "Make sure everyone knows the meeting schedule."] },
      { level: "B1", vi: "Tôi luôn đảm bảo văn phòng sạch sẽ và an toàn.",
        en: ["I always make sure the office is clean and safe.", "I always make sure that the office is clean and safe."],
        parts: [["Tôi luôn đảm bảo", "I always make sure"], ["văn phòng sạch sẽ và an toàn", "the office is clean and safe."]] },
      { level: "B1", vi: "Chúng tôi đảm bảo nhân viên mới có máy tính ngay ngày đầu tiên.",
        en: ["We make sure new employees have a computer on their first day.", "We make sure that new employees have a computer on their first day.", "We make sure new staff have a laptop on their first day."],
        parts: [["Chúng tôi đảm bảo nhân viên mới có máy tính", "We make sure new employees have a computer"], ["ngay ngày đầu tiên", "on their first day."]] },

      { level: "B2", vi: "Trước khi ban hành quy định mới, tôi luôn đảm bảo nó được giải thích rõ cho toàn bộ nhân viên.",
        en: ["Before introducing a new policy, I always make sure it is clearly explained to all employees.", "Before issuing a new regulation, I always make sure that it's clearly explained to every employee."],
        parts: [["Trước khi ban hành quy định mới", "Before introducing a new policy,"], ["tôi luôn đảm bảo nó được giải thích rõ", "I always make sure it is clearly explained"], ["cho toàn bộ nhân viên", "to all employees."]] },
      { level: "B2", vi: "Tôi đảm bảo mọi hợp đồng lao động đều được ký và lưu trữ đúng quy định.",
        en: ["I make sure all employment contracts are signed and stored properly.", "I make sure that all labor contracts are signed and filed according to regulations."],
        parts: [["Tôi đảm bảo mọi hợp đồng lao động", "I make sure all employment contracts"], ["đều được ký và lưu trữ đúng quy định", "are signed and stored properly."]] },
      { level: "B2", vi: "Để đảm bảo quy trình tuyển dụng công bằng, chúng tôi dùng cùng một bộ câu hỏi cho mọi ứng viên.",
        en: ["To make sure the hiring process is fair, we use the same set of questions for every candidate.", "To make sure that the recruitment process is fair, we use the same questions for all candidates."] },
      { level: "B2", vi: "Khi cắt giảm chi phí, tôi đảm bảo chất lượng dịch vụ cho nhân viên không bị ảnh hưởng.",
        en: ["When cutting costs, I make sure the quality of services for employees isn't affected.", "When reducing costs, I make sure that the quality of employee services is not affected."] },
      { level: "B2", vi: "Tôi lên kế hoạch kỹ để đảm bảo việc chuyển văn phòng không làm gián đoạn công việc.",
        en: ["I planned carefully to make sure the office move didn't disrupt our work.", "I plan carefully to make sure the office move doesn't disrupt work.", "I planned everything carefully to make sure that the office relocation did not interrupt work."],
        parts: [["Tôi lên kế hoạch kỹ", "I planned carefully"], ["để đảm bảo việc chuyển văn phòng", "to make sure the office move"], ["không làm gián đoạn công việc", "didn't disrupt our work"]] }
    ]
  },

  {
    id: "work-deal-with", deck: "work",
    chunk: "deal with ...",
    meaning: "xử lý / giải quyết …",
    structure: "deal with + N",
    sentences: [
      { level: "B1", vi: "Tôi xử lý khiếu nại của nhân viên một cách công bằng.",
        en: ["I deal with employee complaints fairly.", "I deal with complaints from employees fairly."] },
      { level: "B1", vi: "Hôm nay tôi phải xử lý rất nhiều email.",
        en: ["I have to deal with a lot of emails today.", "Today I have to deal with a lot of emails.", "I have to deal with lots of emails today."],
        parts: [["Tôi phải xử lý", "I have to deal with"], ["rất nhiều email hôm nay", "a lot of emails today."]] },
      { level: "B1", vi: "Ai sẽ xử lý vấn đề này?",
        en: ["Who will deal with this problem?", "Who will deal with this issue?", "Who is going to deal with this problem?"] },
      { level: "B1", vi: "Cô ấy biết cách xử lý những khách hàng khó tính.",
        en: ["She knows how to deal with difficult customers.", "She knows how to deal with difficult clients."] },
      { level: "B1", vi: "Để tôi xử lý việc đó.",
        en: ["Let me deal with that.", "Let me deal with it."] },

      { level: "B2", vi: "Khi xử lý mâu thuẫn trong nhóm, tôi luôn lắng nghe cả hai bên trước.",
        en: ["When dealing with conflicts in the team, I always listen to both sides first.", "When I deal with team conflicts, I always listen to both sides first."] },
      { level: "B2", vi: "Tôi từng phải xử lý một trường hợp nhân viên vi phạm nội quy nghiêm trọng.",
        en: ["I once had to deal with an employee who seriously broke the company rules.", "I once had to deal with a serious case of an employee breaking company rules."],
        parts: [["Tôi từng phải xử lý một trường hợp nhân viên", "I once had to deal with an employee"], ["vi phạm nội quy nghiêm trọng", "who seriously broke the company rules"]] },
      { level: "B2", vi: "Trưởng phòng nhân sự phải biết cách xử lý những cuộc trò chuyện khó khăn, như thông báo cho nghỉ việc.",
        en: ["An HR manager must know how to deal with difficult conversations, such as letting someone go.", "An HR manager has to know how to deal with difficult conversations, like letting someone go."],
        parts: [["Trưởng phòng nhân sự phải biết cách", "An HR manager must know how"], ["xử lý những cuộc trò chuyện khó khăn", "to deal with difficult conversations,"], ["như thông báo cho nghỉ việc", "such as letting someone go."]] },
      { level: "B2", vi: "Tôi xử lý các yêu cầu hành chính, từ đặt phòng họp đến mua văn phòng phẩm.",
        en: ["I deal with administrative requests, from booking meeting rooms to buying office supplies.", "I deal with admin requests, from booking meeting rooms to purchasing stationery."] },
      { level: "B2", vi: "Cách tốt nhất để xử lý áp lực là chia nhỏ công việc và ưu tiên việc quan trọng.",
        en: ["The best way to deal with pressure is to break the work down and prioritize the important tasks.", "The best way to deal with pressure is to break work into smaller tasks and prioritize the important ones."],
        parts: [["Cách tốt nhất để xử lý áp lực", "The best way to deal with pressure"], ["là chia nhỏ công việc", "is to break the work down"], ["và ưu tiên việc quan trọng", "and prioritize the important tasks"]] }
    ]
  },

  {
    id: "work-come-up-with", deck: "work",
    chunk: "come up with ...",
    meaning: "nghĩ ra / đề xuất …",
    structure: "come up with + ý tưởng / giải pháp / kế hoạch",
    sentences: [
      { level: "B1", vi: "Tôi đã đề xuất một quy trình đánh giá mới.",
        en: ["I came up with a new performance review process.", "I came up with a new evaluation process.", "I came up with a new appraisal process."],
        parts: [["Tôi đã đề xuất", "I came up with"], ["một quy trình đánh giá mới", "a new performance review process."]] },
      { level: "B1", vi: "Chúng ta cần nghĩ ra một giải pháp nhanh.",
        en: ["We need to come up with a quick solution.", "We need to come up with a solution quickly."],
        parts: [["Chúng ta cần nghĩ ra", "We need to come up with"], ["một giải pháp nhanh", "a quick solution."]] },
      { level: "B1", vi: "Cô ấy luôn nghĩ ra những ý tưởng hay.",
        en: ["She always comes up with great ideas.", "She always comes up with good ideas."] },
      { level: "B1", vi: "Bạn có thể nghĩ ra một cái tên cho sự kiện không?",
        en: ["Can you come up with a name for the event?"],
        parts: [["Bạn có thể nghĩ ra", "Can you come up with"], ["một cái tên cho sự kiện không?", "a name for the event?"]] },
      { level: "B1", vi: "Nhóm tôi đã nghĩ ra một chương trình gắn kết nhân viên.",
        en: ["My team came up with an employee engagement program.", "Our team came up with an employee engagement program."],
        parts: [["Nhóm tôi đã nghĩ ra", "My team came up with"], ["một chương trình gắn kết nhân viên", "an employee engagement program."]] },

      { level: "B2", vi: "Để giữ chân nhân tài, tôi đã đề xuất chế độ làm việc linh hoạt và lộ trình thăng tiến rõ ràng.",
        en: ["To retain talent, I came up with flexible working arrangements and clear career paths.", "To keep good employees, I came up with flexible working hours and a clear career path."],
        parts: [["Để giữ chân nhân tài", "To retain talent,"], ["tôi đã đề xuất chế độ làm việc linh hoạt", "I came up with flexible working arrangements"], ["và lộ trình thăng tiến rõ ràng", "and clear career paths."]] },
      { level: "B2", vi: "Khi ngân sách bị cắt giảm, chúng tôi phải nghĩ ra cách tổ chức sự kiện tiết kiệm hơn.",
        en: ["When the budget was cut, we had to come up with cheaper ways to organize events.", "When our budget was cut, we had to come up with a cheaper way to organize events."],
        parts: [["Khi ngân sách bị cắt giảm", "When the budget was cut,"], ["chúng tôi phải nghĩ ra cách tiết kiệm hơn", "we had to come up with cheaper ways"], ["để tổ chức sự kiện", "to organize events."]] },
      { level: "B2", vi: "Tôi đã đề xuất một kế hoạch giúp tiết kiệm 15% chi phí văn phòng phẩm mỗi năm.",
        en: ["I came up with a plan to save 15% on office supplies every year.", "I came up with a plan that saves 15% on stationery costs each year."],
        parts: [["Tôi đã đề xuất một kế hoạch", "I came up with a plan"], ["giúp tiết kiệm 15% chi phí văn phòng phẩm", "to save 15% on office supplies"], ["mỗi năm", "every year"]] },
      { level: "B2", vi: "Nếu được nhận, trong ba tháng đầu tôi sẽ đề xuất một kế hoạch cải thiện trải nghiệm của nhân viên.",
        en: ["If I get the job, I will come up with a plan to improve the employee experience in the first three months.", "If I'm hired, I'll come up with a plan to improve the employee experience within the first three months."],
        parts: [["Nếu được nhận", "If I get the job,"], ["tôi sẽ đề xuất một kế hoạch", "I will come up with a plan"], ["cải thiện trải nghiệm của nhân viên", "to improve the employee experience"], ["trong ba tháng đầu", "in the first three months."]] },
      { level: "B2", vi: "Thay vì chỉ ra vấn đề, tôi khuyến khích nhân viên tự nghĩ ra giải pháp.",
        en: ["Instead of just pointing out problems, I encourage employees to come up with their own solutions.", "Rather than just pointing out problems, I encourage staff to come up with solutions themselves."] }
    ]
  },

  {
    id: "work-which-helped", deck: "work",
    chunk: "which helped ...",
    meaning: "…, việc đó giúp … (nêu kết quả)",
    structure: "…, which helped (to) + V",
    match: ["which\\s+(?:helped|helps|has\\s+helped|will\\s+help)"],
    sentences: [
      { level: "B1", vi: "Tôi đã rút ngắn thời gian tuyển dụng, điều này giúp tiết kiệm chi phí.",
        en: ["I reduced the hiring time, which helped save costs.", "I shortened the hiring time, which helped to save money.", "I reduced the time to hire, which helped cut costs."] },
      { level: "B1", vi: "Chúng tôi tổ chức đào tạo hằng tháng, việc này giúp nhân viên tự tin hơn.",
        en: ["We organized monthly training, which helped employees feel more confident.", "We held monthly training sessions, which helped staff become more confident."] },
      { level: "B1", vi: "Tôi đã làm sổ tay cho nhân viên mới, việc đó giúp họ hoà nhập nhanh hơn.",
        en: ["I created a handbook for new employees, which helped them settle in faster.", "I made a handbook for new employees, which helped them fit in more quickly."] },
      { level: "B1", vi: "Công ty chuyển sang phần mềm chấm công, điều này giúp giảm sai sót.",
        en: ["The company switched to time-tracking software, which helped reduce errors.", "The company switched to attendance software, which helped to reduce mistakes."] },
      { level: "B1", vi: "Chúng tôi lắng nghe góp ý của nhân viên, việc đó giúp tăng sự gắn kết.",
        en: ["We listened to employee feedback, which helped increase engagement.", "We listened to feedback from employees, which helped improve engagement."] },

      { level: "B2", vi: "Tôi đã xây dựng lại quy trình hội nhập, điều này giúp giảm 15% tỷ lệ nghỉ việc trong năm đầu.",
        en: ["I redesigned the onboarding process, which helped reduce first-year turnover by 15%.", "I rebuilt the onboarding process, which helped to reduce turnover in the first year by 15%."] },
      { level: "B2", vi: "Chúng tôi đàm phán lại hợp đồng với nhà cung cấp, việc này giúp công ty tiết kiệm 200 triệu đồng mỗi năm.",
        en: ["We renegotiated our contracts with suppliers, which helped the company save 200 million dong a year.", "We renegotiated our supplier contracts, which helped the company save 200 million VND per year."] },
      { level: "B2", vi: "Tôi áp dụng khảo sát mức độ hài lòng hằng quý, việc đó giúp ban giám đốc phát hiện vấn đề sớm hơn.",
        en: ["I introduced quarterly satisfaction surveys, which helped management spot problems earlier.", "I introduced a quarterly satisfaction survey, which helped the management team identify problems earlier."] },
      { level: "B2", vi: "Chúng tôi chuyển toàn bộ hồ sơ giấy sang hệ thống số, điều này giúp tìm tài liệu nhanh hơn nhiều.",
        en: ["We moved all our paper records to a digital system, which helped us find documents much faster.", "We digitized all our paper files, which helped us find documents much more quickly."] },
      { level: "B2", vi: "Tôi đề xuất chế độ làm việc linh hoạt, việc này giúp chúng tôi giữ chân được nhiều nhân viên giỏi.",
        en: ["I proposed flexible working hours, which helped us keep many talented employees.", "I introduced flexible working arrangements, which helped us retain a lot of good employees."] }
    ]
  },

  {
    id: "work-there-was-a-time-when", deck: "work",
    chunk: "there was a time when ...",
    meaning: "có lần / đã có lúc … (kể chuyện khi phỏng vấn)",
    structure: "There was a time when + S + had to + V …  (kể theo STAR: tình huống → nhiệm vụ → hành động → kết quả)",
    sentences: [
      { level: "B1", vi: "Có lần tôi phải sắp xếp lại cả văn phòng trong một tuần.",
        en: ["There was a time when I had to reorganize the whole office in one week.", "There was a time when I had to reorganize the entire office in a week."],
        parts: [["Có lần", "There was a time when"], ["tôi phải sắp xếp lại cả văn phòng", "I had to reorganize the whole office"], ["trong một tuần", "in one week."]] },
      { level: "B1", vi: "Có lần tôi phải tuyển 20 người trong một tháng.",
        en: ["There was a time when I had to hire 20 people in one month.", "There was a time when I had to hire twenty people in a month.", "There was a time when I had to recruit 20 people in one month."],
        parts: [["Có lần", "There was a time when"], ["tôi phải tuyển 20 người trong một tháng", "I had to hire 20 people in one month."]] },
      { level: "B1", vi: "Có lần chúng tôi phải làm việc cả cuối tuần.",
        en: ["There was a time when we had to work all weekend.", "There was a time when we had to work through the weekend."],
        parts: [["Có lần", "There was a time when"], ["chúng tôi phải làm việc cả cuối tuần", "we had to work all weekend."]] },
      { level: "B1", vi: "Có lần tôi phải nói “không” với sếp.",
        en: ["There was a time when I had to say no to my boss."],
        parts: [["Có lần", "There was a time when"], ["tôi phải nói “không” với sếp", "I had to say no to my boss."]] },
      { level: "B1", vi: "Có lần tôi phải thuyết trình trước toàn công ty.",
        en: ["There was a time when I had to give a presentation to the whole company.", "There was a time when I had to present in front of the whole company."],
        parts: [["Có lần", "There was a time when"], ["tôi phải thuyết trình trước toàn công ty", "I had to give a presentation to the whole company."]] },

      { level: "B2", vi: "Có lần tôi phải giải quyết mâu thuẫn giữa hai trưởng bộ phận, và tôi đã gặp riêng từng người trước.",
        en: ["There was a time when I had to resolve a conflict between two department heads, and I met each of them separately first.", "There was a time when I had to resolve a conflict between two department heads, so I talked to each of them separately first."],
        parts: [["Có lần", "There was a time when"], ["tôi phải giải quyết mâu thuẫn", "I had to resolve a conflict"], ["giữa hai trưởng bộ phận", "between two department heads,"], ["và tôi đã gặp riêng từng người trước", "and I met each of them separately first."]] },
      { level: "B2", vi: "Có lần công ty phải cắt giảm 10% nhân sự, và tôi phụ trách thông báo cho từng nhân viên.",
        en: ["There was a time when the company had to cut 10% of its staff, and I was responsible for informing each employee.", "There was a time when the company had to lay off 10% of its employees, and I was responsible for telling each person."],
        parts: [["Có lần", "There was a time when"], ["công ty phải cắt giảm 10% nhân sự", "the company had to cut 10% of its staff,"], ["và tôi phụ trách thông báo cho từng nhân viên", "and I was responsible for informing each employee."]] },
      { level: "B2", vi: "Có lần chúng tôi chỉ có hai tuần để chuyển văn phòng, nên tôi đã lập kế hoạch chi tiết cho từng ngày.",
        en: ["There was a time when we only had two weeks to move offices, so I made a detailed plan for each day.", "There was a time when we had only two weeks to relocate the office, so I made a detailed plan for every day."],
        parts: [["Có lần", "There was a time when"], ["chúng tôi chỉ có hai tuần để chuyển văn phòng", "we only had two weeks to move offices,"], ["nên tôi đã lập kế hoạch chi tiết cho từng ngày", "so I made a detailed plan for each day."]] },
      { level: "B2", vi: "Có lần một nhân viên giỏi muốn nghỉ việc, và tôi đã thuyết phục được cô ấy ở lại bằng một lộ trình phát triển rõ ràng.",
        en: ["There was a time when a top employee wanted to quit, and I convinced her to stay with a clear development plan.", "There was a time when one of our best employees wanted to leave, and I persuaded her to stay by offering a clear career path."],
        parts: [["Có lần", "There was a time when"], ["một nhân viên giỏi muốn nghỉ việc", "a top employee wanted to quit,"], ["và tôi đã thuyết phục được cô ấy ở lại", "and I convinced her to stay"], ["bằng một lộ trình phát triển rõ ràng", "with a clear development plan."]] },
      { level: "B2", vi: "Có lần tôi phải triển khai một chính sách mới mà nhiều người phản đối, nên tôi tổ chức các buổi đối thoại để lắng nghe họ.",
        en: ["There was a time when I had to roll out a new policy that many people opposed, so I organized open discussions to listen to them.", "There was a time when I had to introduce a new policy that a lot of people disagreed with, so I held open discussions to hear their concerns."],
        parts: [["Có lần", "There was a time when"], ["tôi phải triển khai một chính sách mới", "I had to roll out a new policy"], ["mà nhiều người phản đối", "that many people opposed,"], ["nên tôi tổ chức các buổi đối thoại để lắng nghe họ", "so I organized open discussions to listen to them."]] }
    ]
  },

  {
    id: "work-if-i-were-given", deck: "work",
    chunk: "if I were given ...",
    meaning: "nếu tôi được giao / được nhận … (thì tôi sẽ …)",
    structure: "If I were given + this position / the chance, I would + V",
    sentences: [
      { level: "B1", vi: "Nếu được nhận vị trí này, tôi sẽ gặp từng thành viên trong nhóm trước.",
        en: ["If I were given this position, I would meet each team member first.", "If I were given this position, I would first meet every member of the team."] },
      { level: "B1", vi: "Nếu được giao dự án này, tôi sẽ hoàn thành trong ba tháng.",
        en: ["If I were given this project, I would finish it in three months.", "If I were given this project, I would complete it within three months."] },
      { level: "B1", vi: "Nếu có cơ hội, tôi sẽ học thêm về luật lao động.",
        en: ["If I were given the chance, I would learn more about labor law.", "If I were given the opportunity, I would learn more about labor law."] },
      { level: "B1", vi: "Nếu được nhận vai trò này, tôi sẽ cải thiện quy trình tuyển dụng.",
        en: ["If I were given this role, I would improve the recruitment process.", "If I were given this role, I would improve the hiring process."] },
      { level: "B1", vi: "Nếu có thêm thời gian, tôi sẽ làm tốt hơn.",
        en: ["If I were given more time, I would do a better job.", "If I were given more time, I would do better."] },

      { level: "B2", vi: "Nếu được nhận vị trí này, việc đầu tiên tôi làm là tìm hiểu văn hoá công ty và những khó khăn hiện tại của phòng.",
        en: ["If I were given this position, the first thing I would do is learn about the company culture and the department's current challenges.", "If I were given this position, the first thing I'd do is learn about the company culture and the current challenges of the department."],
        parts: [["Nếu được nhận vị trí này", "If I were given this position,"], ["việc đầu tiên tôi làm là", "the first thing I would do is"], ["tìm hiểu văn hoá công ty", "learn about the company culture"], ["và những khó khăn hiện tại của phòng", "and the department's current challenges."]] },
      { level: "B2", vi: "Nếu được giao quản lý ngân sách hành chính, tôi sẽ rà soát lại tất cả hợp đồng với nhà cung cấp.",
        en: ["If I were given the admin budget to manage, I would review all our supplier contracts.", "If I were given responsibility for the administrative budget, I would review all supplier contracts."] },
      { level: "B2", vi: "Nếu có cơ hội, tôi sẽ xây dựng một chương trình đào tạo kỹ năng quản lý cho các trưởng nhóm.",
        en: ["If I were given the opportunity, I would build a management training program for team leaders.", "If I were given the chance, I would develop a management training program for team leaders."],
        parts: [["Nếu có cơ hội", "If I were given the opportunity"], ["tôi sẽ xây dựng một chương trình đào tạo kỹ năng quản lý", "I would build a management training program"], ["cho các trưởng nhóm", "for team leaders"]] },
      { level: "B2", vi: "Nếu được nhận, trong 90 ngày đầu tôi sẽ tập trung lắng nghe trước khi đề xuất thay đổi.",
        en: ["If I were given the job, I would focus on listening in the first 90 days before suggesting any changes.", "If I were given the position, I would spend the first 90 days listening before proposing any changes."],
        parts: [["Nếu được nhận", "If I were given the job,"], ["tôi sẽ tập trung lắng nghe", "I would focus on listening"], ["trong 90 ngày đầu", "in the first 90 days"], ["trước khi đề xuất thay đổi", "before suggesting any changes."]] },
      { level: "B2", vi: "Nếu được bổ sung thêm người, tôi sẽ chia nhóm thành hai mảng: nhân sự và hành chính.",
        en: ["If I were given more staff, I would divide the team into two areas: HR and administration.", "If I were given more people, I would split the team into two areas: HR and admin."] }
    ]
  },

  {
    id: "work-look-for-an-opportunity-to", deck: "work",
    chunk: "look for an opportunity to ...",
    meaning: "tìm kiếm cơ hội để …",
    structure: "be looking for an opportunity to + V",
    sentences: [
      { level: "B1", vi: "Tôi đang tìm cơ hội để phát triển sự nghiệp.",
        en: ["I'm looking for an opportunity to grow my career.", "I'm looking for an opportunity to develop my career.", "I am looking for an opportunity to grow in my career."],
        parts: [["Tôi đang tìm cơ hội để", "I'm looking for an opportunity to"], ["phát triển sự nghiệp", "grow my career."]] },
      { level: "B1", vi: "Tôi đang tìm cơ hội để làm việc ở một công ty lớn hơn.",
        en: ["I'm looking for an opportunity to work at a bigger company.", "I'm looking for an opportunity to work for a larger company."],
        parts: [["Tôi đang tìm cơ hội để làm việc", "I'm looking for an opportunity to work"], ["ở một công ty lớn hơn", "at a bigger company."]] },
      { level: "B1", vi: "Tôi đang tìm cơ hội để quản lý một nhóm.",
        en: ["I'm looking for an opportunity to lead a team.", "I'm looking for an opportunity to manage a team."],
        parts: [["Tôi đang tìm cơ hội để", "I'm looking for an opportunity to"], ["quản lý một nhóm", "lead a team."]] },
      { level: "B1", vi: "Chị ấy đang tìm cơ hội để học hỏi thêm.",
        en: ["She is looking for an opportunity to learn more.", "She's looking for an opportunity to learn more."],
        parts: [["Chị ấy đang tìm cơ hội để", "She is looking for an opportunity to"], ["học hỏi thêm", "learn more."]] },
      { level: "B1", vi: "Tôi đang tìm cơ hội để vận dụng kinh nghiệm của mình.",
        en: ["I'm looking for an opportunity to use my experience.", "I'm looking for an opportunity to apply my experience."],
        parts: [["Tôi đang tìm cơ hội để", "I'm looking for an opportunity to"], ["vận dụng kinh nghiệm của mình", "use my experience."]] },

      { level: "B2", vi: "Sau 8 năm làm nhân sự, tôi đang tìm cơ hội để đảm nhận vai trò quản lý cả hành chính lẫn nhân sự.",
        en: ["After eight years in HR, I'm looking for an opportunity to take on a role managing both HR and admin.", "After 8 years in HR, I'm looking for an opportunity to take on a management role covering both HR and administration."],
        parts: [["Sau 8 năm làm nhân sự", "After eight years in HR,"], ["tôi đang tìm cơ hội để đảm nhận", "I'm looking for an opportunity to take on"], ["vai trò quản lý cả hành chính lẫn nhân sự", "a role managing both HR and admin."]] },
      { level: "B2", vi: "Tôi đang tìm cơ hội để áp dụng những gì đã học vào một môi trường năng động hơn.",
        en: ["I'm looking for an opportunity to apply what I've learned in a more dynamic environment.", "I'm looking for an opportunity to apply what I have learned in a more dynamic environment."],
        parts: [["Tôi đang tìm cơ hội để áp dụng", "I'm looking for an opportunity to apply"], ["những gì đã học", "what I've learned"], ["vào một môi trường năng động hơn", "in a more dynamic environment"]] },
      { level: "B2", vi: "Tôi rời công ty cũ vì tôi đang tìm cơ hội để đóng góp ở cấp chiến lược.",
        en: ["I left my previous company because I was looking for an opportunity to contribute at a strategic level.", "I left my old company because I was looking for an opportunity to contribute at a more strategic level."],
        parts: [["Tôi rời công ty cũ", "I left my previous company"], ["vì tôi đang tìm cơ hội để đóng góp", "because I was looking for an opportunity to contribute"], ["ở cấp chiến lược", "at a strategic level."]] },
      { level: "B2", vi: "Tôi đang tìm cơ hội để xây dựng văn hoá doanh nghiệp từ đầu.",
        en: ["I'm looking for an opportunity to build a company culture from the ground up.", "I'm looking for an opportunity to build company culture from scratch."],
        parts: [["Tôi đang tìm cơ hội để xây dựng", "I'm looking for an opportunity to build"], ["văn hoá doanh nghiệp", "a company culture"], ["từ đầu", "from the ground up"]] },
      { level: "B2", vi: "Tôi ứng tuyển vị trí này vì tôi đang tìm cơ hội để gắn bó lâu dài với một công ty có giá trị rõ ràng.",
        en: ["I applied for this position because I'm looking for an opportunity to stay long-term at a company with clear values.", "I'm applying for this position because I'm looking for an opportunity to commit long-term to a company with clear values."],
        parts: [["Tôi ứng tuyển vị trí này", "I applied for this position"], ["vì tôi đang tìm cơ hội để gắn bó lâu dài", "because I'm looking for an opportunity to stay long-term"], ["với một công ty có giá trị rõ ràng", "at a company with clear values."]] }
    ]
  }
]);
