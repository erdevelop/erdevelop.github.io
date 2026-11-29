/* Dil — Oyun Bahçesi kabuğunun İngilizce görünümü. Site genelindeki dil tercihini (localStorage 'erdevelop-lang', ?lang=en) izler.
   İngilizcede: oyun adları/açıklamaları İngilizceye çevrilir, kabuktaki (menü, kartlar, görevler, rozetler, hesap, yardım çerçevesi) metin
   düğümleri sözlükle çevrilir. Oyunların kendi içi (#gameMount) dokunulmaz; İngilizce seçeneği olan oyunlar Dil.en'e bakıp İngilizce açılır.
   Dil.t(tr, en) küçük yardımcı; Dil.degistir() tercihi değiştirip sayfayı yeniler. */
(function () {
'use strict';
const qs = new URLSearchParams(location.search).get('lang');
let dil = qs === 'en' || qs === 'tr' ? qs : (() => { try { return localStorage.getItem('erdevelop-lang') === 'en' ? 'en' : 'tr'; } catch (e) { return 'tr'; } })();
if (qs) try { localStorage.setItem('erdevelop-lang', qs); } catch (e) { }
const en = dil === 'en';
const OYUN = {"gunlukkelime": ["Daily Word", "Find the 5-letter word of the day in 6 tries; colours and a short explanation guide you after each guess. Turkish, English, French, German."], "sudoku": ["Sudoku", "Three daily puzzles, a 60-level journey and free play in five difficulties; notes, explained hints, four board themes."], "blok": ["Block Puzzle", "Drag pieces onto an 8×8 board and clear rows and columns. Classic mode and a daily game."], "solitaire": ["Solitaire", "Classic Klondike; every deal is solvable, unlimited undo, hints and a daily deal."], "mayin": ["Minesweeper", "Safe first tap and no-guess boards; flag mode, logical hints, daily board."], "g2048": ["2048", "Swipe, merge equal numbers, reach 2048. Three undos."], "nonogram": ["Nonogram", "Picture logic: paint the hidden pattern from the numbers. Four sizes and a daily puzzle."], "balon": ["Bubble Pop", "Aim, join three bubbles of a colour and pop them. Level by level; the ceiling drops as you miss."], "renksirala": ["Colour Sort", "Sort the coloured liquids so each tube holds one colour. Every level is solvable; undo and hints."], "kelimeavi": ["Word Hunt", "Find hidden Turkish words on a theme by swiping across the letters. Easy, medium, hard and a daily puzzle."], "kakuro": ["Kakuro", "Cross-sum number puzzle with a combination helper, pencil marks, hints and a daily puzzle."], "boru": ["Pipe Connect", "Tap to rotate pipes and carry water from the pump to every house with no open ends. Easy, medium, hard and a daily puzzle."], "hafiza": ["Memory Cards", "Flip cards and find the pairs. Five themed decks, four sizes, two-player mode and a daily game."], "kelimeturet": ["Word Builder (Turkish)", "Swipe across the letter wheel to build Turkish words. 247 levels, bonus words, hints and a daily level."], "birislem": ["Number Target", "Reach the target with six numbers and four operations. Daily puzzle, free mode, stars and streaks."], "milyoner": ["Million Ladder (quiz)", "Turkish general-knowledge quiz: climb 12 questions to a million with three lifelines and a daily contest."], "tavla": ["Backgammon", "Classic backgammon against the computer or online: quick match or send a room code to a friend. Legal moves are highlighted."], "okey": ["Okey", "Four-player Okey (Turkish tile rummy) against the computer or online with friends; empty seats are filled by bots. Drag tiles to arrange, auto-sort and a finish prompt."], "okey101": ["101 Okey", "Four-player 101 Okey: open with 101 points or five pairs, add tiles to sets on the table, swap the joker. Against the computer or online; five-hand match."], "batak": ["Batak", "Batak, the Turkish trick-taking card game with bidding and trumps. Against the computer or online with friends; bots fill empty seats."], "king": ["King (card game)", "Classic Turkish King: 20 deals of penalty games and trumps. Vs computer or online."], "tombala": ["Tombala (Bingo)", "Turkish New Year bingo: mark the called numbers, shout Çinko and Tombala. Vs computer or online with friends."], "mangala": ["Mangala", "Traditional Turkish mancala game. Vs computer (3 levels) or online."], "dokuztas": ["Nine Men’s Morris", "Classic Nine Men’s Morris. Vs computer (3 levels) or online."], "amiral": ["Battleship", "Classic Battleship. Vs computer (3 levels) or online; your fleet stays on your device."], "kelimemasasi": ["Word Table (Turkish)", "Turkish Scrabble-style word game with a 100k-word dictionary. Vs computer or online."], "neonyol": ["Neon Road", "3D endless neon runner: steer the ball, dodge blocks and gaps. Three difficulties and weekly best."], "tugla": ["Brick Breaker", "Classic brick breaker with power-ups like multi-ball, laser and fireball, and endless levels."], "dusen": ["Falling Blocks", "Classic falling-block puzzle with ghost piece, hold, levels and a daily game."], "renklitop": ["Color Lines", "Retro color lines: move balls and line up five of a colour. Daily game and high score."], "bombaci": ["Bomber", "Classic maze bomber: vs computer or online with 2–4 players."], "kanatcirp": ["Flap", "Tap to flap and fly the little bird through the gaps."], "kaydirma": ["Sliding Puzzle", "Slide the tiles into order, with numbers, pictures or your own photo."], "tasesleme": ["Tile Match", "Match pairs of free tiles and clear the board (mahjong solitaire)."], "orumcek": ["Spider Solitaire", "The classic two-deck solitaire: build full King-to-Ace runs of one suit."], "freecell": ["FreeCell", "Solitaire with every card face up: use 4 free cells to build the foundations."], "tabu": ["Taboo", "Party classic for two teams on one phone."], "sayiavi": ["Number Hunt", "Crack the hidden 4-digit number solo or race 2\\u20134 players online."], "cizbil": ["Draw & Guess", "Draw and guess online with 2\\u20134 friends or in teams on one phone."], "isimsehir": ["Name City", "The classic category word game online with friends or vs computer."], "cengel": ["Mini Crossword", "A new mini crossword every day."], "adamasmaca": ["Hangman", "Turkish hangman with ten topics and a daily word."], "bayrak": ["Flag Quiz", "Flags and capitals of 195 countries."], "ilbulmaca": ["Province Quiz", "Learn the 81 provinces of T\\u00fcrkiye on the map."], "renkkart": ["Color Cards", "Match colors and numbers, play action cards; 2\\u20134 players online."], "zar": ["Dice Game", "Five-dice scoring game solo or with 2\\u20134 players."], "reversi": ["Reversi", "Flip your opponent\\u2019s discs; vs computer or online."], "dorttas": ["Four in a Row", "Drop discs and connect four, vs computer or online."], "yilan": ["Snake", "Classic snake with a vs-computer arena and online play for 2\\u20134."], "hayalet": ["Ghost Chase", "Maze chase classic with a new maze every level."], "karsiya": ["Road Hopper", "Arcade classic: hop the frog across the road and river."], "goktasi": ["Space Rocks", "Arcade classic: blast drifting space rocks with your ship."], "istila": ["Space Raiders", "Arcade classic: shoot down the marching aliens wave after wave."], "kizma": ["Ludo", "Classic ludo-style board game vs computer or online with 2\\u20134 players."], "pisti": ["Pişti", "Classic Pişti, the Turkish fishing card game: capture with a matching card or a jack. Against the computer or online; first to 101."], "dama": ["Turkish Draughts", "Turkish draughts: pieces move forward and sideways, captures are compulsory (maximum capture), flying kings. Against the computer or online."], "satranc": ["Chess", "Chess against the computer (white or black, two levels) or online. Legal moves are shown; hints, undo and a guide to how the pieces move."], "kutuitme": ["Box Pusher", "Push every box onto a target. 70 solvable levels with stars for the fewest pushes, unlimited undo."]};
window.Dil = {
  dil, en, t: (tr, e) => en ? e : tr, oyun: id => OYUN[id] || null,
  degistir() { try { localStorage.setItem('erdevelop-lang', en ? 'tr' : 'en'); } catch (e) { } const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); }
};
const dugme = () => { const h = document.querySelector('.hero'); if (!h || document.getElementById('dilBtn')) return;
  const b = document.createElement('button'); b.id = 'dilBtn'; b.type = 'button'; b.textContent = en ? '🌐 Türkçe' : '🌐 English'; b.setAttribute('aria-label', en ? 'Türkçe' : 'English');
  b.style.cssText = 'float:right;margin:4px 0 0 8px;padding:6px 11px;border-radius:999px;background:var(--bg2);color:var(--ink);font-weight:800;font-size:12.5px;border:1px solid var(--line,transparent)'; b.onclick = () => Dil.degistir(); h.insertBefore(b, h.firstChild); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dugme); else dugme();
if (!en) return;
document.documentElement.lang = 'en';
/* oyun adları ve açıklamaları: Türkçe ad aramada kalsın */
(window.GAMES || []).forEach(g => { const o = OYUN[g.id]; if (!o) return; g.trTitle = g.title; g.tags = (g.tags || '') + ' ' + g.title + ' ' + o[0]; g.title = o[0]; g.aciklama = o[1]; });
const SOZ = {
  /* üst bar, ana ekran */
  'Oyun Bahçesi': 'Game Garden', 'Oyna, biraz dağıl.': 'Play, unwind a little.',
  'Az ama özenli oyunlar; yenileri sırayla ekleniyor. Hesabınla girince ilerlemen her cihazda seninle gelir.': 'Carefully made games, with new ones added regularly. Sign in and your progress follows you to every device.',
  'Oyun ara…': 'Search games…', 'Aramaya uyan oyun yok.': 'No games match your search.', 'Oyunlar': 'Games', 'Giriş': 'Sign in', 'Oyna ›': 'Play ›',
  'Tümü': 'All', 'Bulmaca': 'Puzzle', 'Kelime': 'Word', 'Masa': 'Board & cards', 'Refleks': 'Arcade', 'Kart': 'Cards', 'Günlük': 'Daily', 'Genel': 'General', 'Çevrimiçi': 'Online',
  'Ana ekrana ekle': 'Add to home screen', 'Ana sayfa': 'Home', 'Skorlar': 'Scores', 'Skor tablosu': 'Scoreboard', 'Ses': 'Sound', 'Sesi aç/kapat': 'Toggle sound', 'Tema': 'Theme', 'Temayı değiştir': 'Change theme',
  'Geri': 'Back', 'Nasıl oynanır': 'How to play', 'Skorunu paylaş': 'Share your score', 'Yeniden başlat': 'Restart', 'Kapat': 'Close',
  'Paylaş': 'Share', 'Kopyalandı': 'Copied', 'bugün çöz': 'play today', 'Dil': 'Language',
  /* günlük görevler, hafta, turnuva */
  'GÜNLÜK GÖREVLER': 'DAILY QUESTS', '🏅 Rozetler': '🏅 Badges', 'Rozetler': 'Badges', '+30 XP': '+30 XP',
  '🎉 Bugünlük hepsi tamam. Yarın yeni görevler gelecek.': '🎉 All done for today. New quests arrive tomorrow.',
  'BU HAFTA': 'THIS WEEK', 'oyun oynadın': 'games played', 'farklı oyun ·': 'different games ·', 'günün bulmacası': 'daily puzzles', 'rekor': 'records', 'En çok:': 'Most played:',
  'Geçen haftayla aynı tempo': 'Same pace as last week', 'Paz': 'Sun', 'Pzt': 'Mon', 'Sal': 'Tue', 'Çar': 'Wed', 'Per': 'Thu', 'Cum': 'Fri', 'Cts': 'Sat',
  '🔴 Cumartesi Turnuvası sürüyor': '🔴 Saturday Tournament is live', '🏆 Cumartesi Turnuvası bu akşam 20.00’de': '🏆 Saturday Tournament tonight at 20:00',
  'Bunu sevdiysen şunlara da bak 👉': 'If you liked this, try these 👉',
  /* görev metinleri */
  'Bir günün bulmacasını çöz': 'Solve a daily puzzle', '3 farklı oyun aç': 'Open 3 different games', 'İki bulmaca çöz (Sudoku, Kakuro, Kelime Avı, Boru…)': 'Solve two puzzles (Sudoku, Kakuro, Word Search, Pipes…)',
  'Bir Sudoku çöz': 'Solve a Sudoku', 'Kelime Avı’nda bir bulmaca bitir': 'Finish a Word Search puzzle', 'Boru Bağla’da bir bulmaca bitir': 'Finish a Pipes puzzle', 'Bir Kakuro çöz': 'Solve a Kakuro',
  'Balon Patlatma, 2048 ya da Blok Bulmaca’da bir oyun bitir': 'Finish a game of Bubble Pop, 2048 or Block Puzzle', 'Bilgisayara karşı bir masa oyunu kazan': 'Win a board or card game against the computer',
  'Pişti’de bir pişti yap': 'Make a pişti in Pişti', 'Okey’de bir el bitir': 'Finish a hand in Okey', 'Tavlada bir oyun kazan': 'Win a game of backgammon', 'Satrançta bir oyun kazan (kolay da olur)': 'Win a chess game (easy counts)',
  'Damada bir oyun kazan': 'Win a game of draughts', 'Batak’ta bir ihale tuttur': 'Make your bid in Batak', 'Bir İşlem’de hedefe tam ulaş': 'Hit the exact target in Number Target', 'Tombalada bir çinko yap': 'Complete a line in Tombola',
  'King’de bir el oyna': 'Play a hand of King', '101 Okey’de elini aç': 'Open your hand in 101 Okey',
  /* rozetler */
  'İlk Adım': 'First Step', 'İlk oyununu bitir': 'Finish your first game', 'Meraklı': 'Curious', '5 farklı oyun aç': 'Open 5 different games', 'Gezgin': 'Explorer', '10 farklı oyun aç': 'Open 10 different games',
  'Koleksiyoncu': 'Collector', 'Oyun Bahçesi’ndeki bütün oyunları aç': 'Open every game in Game Garden', 'Bağımlı': 'Hooked', '50 oyun bitir': 'Finish 50 games', 'Müdavim': 'Regular', '200 oyun bitir': 'Finish 200 games',
  'Rekortmen': 'Record Breaker', '5 kez rekor kır': 'Beat your record 5 times', 'Seviye 5': 'Level 5', '5. seviyeye ulaş': 'Reach level 5', 'Seviye 10': 'Level 10', '10. seviyeye ulaş': 'Reach level 10',
  'Günün Kahramanı': 'Hero of the Day', 'Bulmaca Tutkunu': 'Puzzle Lover', '30 günün bulmacasını çöz': 'Solve 30 daily puzzles', 'Üç Gün': 'Three Days', '3 gün üst üste günün bulmacası': 'Daily puzzle 3 days in a row',
  'Yedi Gün': 'Seven Days', '7 gün üst üste günün bulmacası': 'Daily puzzle 7 days in a row', 'Bir Ay': 'One Month', '30 gün üst üste günün bulmacası': 'Daily puzzle 30 days in a row',
  'Görevci': 'Quester', '10 günlük görev tamamla': 'Complete 10 daily quests', 'Görev Haftası': 'Quest Week', '7 gün bütün görevleri bitir': 'Finish all quests on 7 days',
  'Tavlacı': 'Backgammon Player', 'Bilgisayara karşı 10 tavla kazan': 'Win 10 backgammon games against the computer', 'Mars!': 'Gammon!', 'Tavlada rakibini mars et': 'Gammon your opponent in backgammon',
  'Okeyci': 'Okey Player', 'Okey’de 10 el bitir': 'Finish 10 hands in Okey', 'Okeyi Atan': 'Joker Finish', 'Okey’de okeyi atarak bitir': 'Finish an Okey hand by discarding the joker',
  'Çiftçi': 'Pairs Player', 'Okey’de çiftle bitir': 'Finish an Okey hand with pairs', 'Yüzbir': 'One-O-One', '101 Okey’de 10 kez el aç': 'Open your hand 10 times in 101 Okey',
  'Elden Bitti': 'Straight Out', '101 Okey’de elden bitir': 'Go out in one go in 101 Okey', 'İhaleci': 'Bidder', 'Batak’ta 10 ihale tuttur': 'Make your bid 10 times in Batak',
  'Piştici': 'Pişti Player', '10 pişti yap': 'Make 10 piştis', 'Vale Piştisi': 'Jack Pişti', 'Valeyle vale piştisi yap': 'Capture a jack with a jack in Pişti',
  'Dama!': 'Crowned!', 'Damada bir taşını dama yap': 'Crown a piece in draughts', 'Damacı': 'Draughts Player', 'Bilgisayara karşı 10 dama kazan': 'Win 10 draughts games against the computer',
  'Şah Mat': 'Checkmate', 'Satrançta mat et': 'Checkmate someone in chess', 'Usta İşi': 'Masterwork', 'Satrançta normal seviyedeki bilgisayarı yen': 'Beat the normal-level computer at chess',
  'Sudokucu': 'Sudoku Solver', '10 sudoku çöz': 'Solve 10 sudokus', 'Toplamcı': 'Adder', '5 kakuro çöz': 'Solve 5 kakuros', 'Kelime Avcısı': 'Word Hunter', '10 kelime avı bulmacası bitir': 'Finish 10 word search puzzles',
  'Tesisatçı': 'Plumber', '10 boru bulmacası çöz': 'Solve 10 pipe puzzles', 'Ressam': 'Painter', '5 nonogram çöz': 'Solve 5 nonograms', 'Mayın Uzmanı': 'Mine Expert', '10 mayın tarlası temizle': 'Clear 10 minefields',
  'Sabırlı': 'Patient', '5 solitaire açtır': 'Win 5 solitaire games', 'İlk Masa': 'First Table', 'Çevrimiçi bir oyun bitir': 'Finish an online game', 'İlk Galibiyet': 'First Win', 'Çevrimiçi bir oyun kazan': 'Win an online game',
  'Masanın Ustası': 'Table Master', 'Çevrimiçi 10 oyun kazan': 'Win 10 online games', 'Turnuvacı': 'Tournament Player', 'Cumartesi turnuvasında bir oyun bitir': 'Finish a game in the Saturday tournament',
  'Turnuva Birincisi': 'Tournament Winner', 'Cumartesi turnuvasında birinci ol': 'Win the Saturday tournament', 'Turnuva İkincisi': 'Tournament Runner-up', 'Cumartesi turnuvasında ilk ikiye gir': 'Finish top 2 in the Saturday tournament',
  'Kürsü': 'Podium', 'Cumartesi turnuvasında ilk üçe gir': 'Finish top 3 in the Saturday tournament', 'Masa Arkadaşı': 'Table Buddy', 'Çevrimiçi bir oyunda arkadaşınla oyna': 'Play an online game with a friend',
  'Turnuva Müdavimi': 'Tournament Regular', 'Cumartesi turnuvalarında 5 oyun bitir': 'Finish 5 games in Saturday tournaments',
  /* profil, skorlar, hesap */
  'İlerlemen': 'Your progress', 'Bugünün görevleri': 'Today’s quests', 'En iyi skorların': 'Your best scores', 'Henüz skor yok — bir oyun oyna!': 'No scores yet — play a game!',
  'Hesap oluştur': 'Create account', 'Giriş yap': 'Sign in', 'Oyun bahçesine hoş geldin.': 'Welcome to the Game Garden.', 'Oluştur': 'Create', 'Zaten hesabın var mı?': 'Already have an account?', 'Hesabın yok mu?': 'No account?',
  'İsim': 'Name', 'İsim / Kullanıcı': 'Name / user', 'E-posta': 'Email', 'Şifre': 'Password', 'örn. Ali': 'e.g. Alex', 'en az 6 karakter': 'at least 6 characters', '(isteğe bağlı)': '(optional)',
  '☁️ Bulut hesabı: e-posta ve şifrenle': '☁️ Cloud account: with your email and password you can sign in', 'her cihazdan': 'from any device', 'girersin, skorların seninle gelir.': 'and your scores come with you.',
  'Çıkış yap': 'Sign out', 'Çıkış yapıldı.': 'Signed out.', 'Bir şeyler ters gitti.': 'Something went wrong.', '📋 Son işlemler': '📋 Recent activity',
  'İpucu: giriş yaparsan ilerlemen her cihazda saklanır.': 'Tip: sign in and your progress is saved on every device.', 'İpucu: giriş yaparsan ilerlemen bu cihazda saklanır.': 'Tip: sign in and your progress is saved on this device.',
  'Ağ hatası. Bağlantını kontrol et.': 'Network error. Check your connection.', 'Bu e-posta zaten kayıtlı.': 'This email is already registered.', 'E-posta adresini yaz.': 'Enter your email address.', 'E-posta veya şifre hatalı.': 'Wrong email or password.',
  'Geçersiz e-posta.': 'Invalid email.', 'Kullanıcı bulunamadı.': 'User not found.', 'Çok fazla deneme. Biraz sonra tekrar deneyin.': 'Too many attempts. Try again a little later.', 'Şifre en az 6 karakter olmalı.': 'Password must be at least 6 characters.', 'Şifre yanlış.': 'Wrong password.',
  'İsim en az 2 harf olmalı.': 'Name must be at least 2 letters.', 'Bu isimde bir profil zaten var.': 'A profile with this name already exists.', 'Bu profil şifreli.': 'This profile has a password.', 'Profil bulunamadı.': 'Profile not found.',
  /* yardım, oyun ekranı, bildirimler */
  'Anladım': 'Got it', 'Ayrıntılı kurallar': 'Full rules', '🔗 Bağlantı kopyalandı': '🔗 Link copied', 'Paylaşım bu cihazda desteklenmiyor': 'Sharing isn’t supported on this device', '🔇 Ses kapalı': '🔇 Sound off', '🔊 Ses açık': '🔊 Sound on',
  'Ana ekrana eklendi 🎉': 'Added to home screen 🎉', 'Bu oyun yüklenirken bir sorun oldu.': 'Something went wrong while loading this game.', '3D yükleniyor…': 'Loading 3D…', '3D motoru yüklenemedi. Bağlantını kontrol et.': '3D engine failed to load. Check your connection.',
  'Oyun hatası': 'Game error', 'Yeni rekor': 'New record',
  /* seri kutusu (günlük oyunlarda) */
  'Oynanan': 'Played', 'Çözülen %': 'Solved %', 'Seri': 'Streak', 'En uzun seri': 'Longest streak', 'Son 14 gün': 'Last 14 days', 'Dağılım': 'Distribution', 'Çözülemedi': 'Not solved',
  '🔕 Akşam hatırlatıcısı': '🔕 Evening reminder', 'Hatırlatma saati': 'Reminder time', 'Hatırlatıcı için hesabınla giriş yap.': 'Sign in to use the reminder.',
  'Serin varken o gün hiç bulmaca çözmediysen telefonuna bildirim gelir. Giriş gerekir.': 'If you have a streak and haven’t solved a puzzle that day, you’ll get a notification. Sign-in required.',
  /* site durum çubuğu */
  '⌂ erdevelop': '⌂ erdevelop', 'Geçmiş ▴': 'History ▴', 'Sitede ara': 'Search the site', 'Sitede ara (Ctrl+K)': 'Search the site (Ctrl+K)', 'erdevelop ana sayfa': 'erdevelop home', 'Durum çubuğunu gizle': 'Hide status bar', 'Artı imleci kapat': 'Turn off crosshair cursor'
};
const DESEN = [
  [/^(\d+) seçme oyun$/, '$1 hand-picked games'], [/^(\d+) oyun · yenileri sırayla ekleniyor$/, '$1 games · more on the way'],
  [/^(\d+) gün$/, '$1 days'], [/^🔥 (\d+) gün$/, '🔥 $1 days'], [/^🔥 (\d+) · bugün çöz$/, '🔥 $1 · play today'],
  [/^Geçen haftadan (\d+) oyun fazla 📈$/, '$1 more games than last week 📈'], [/^Geçen haftadan (\d+) oyun az$/, '$1 fewer games than last week'],
  [/^\/7 gün$/, '/7 days'], [/^Seviye (\d+)$/, 'Level $1'], [/^En iyi: (.+)$/, 'Best: $1'], [/^Hoş geldin, (.*)!$/, 'Welcome, $1!'],
  [/^(.+): nasıl oynanır\?$/, 'How to play $1'], [/^Bitimine (?:(\d+) sa )?(\d+) dk · çevrimiçi kazandığın her oyun sayılır$/, (m, a, b) => `Ends in ${a ? a + ' h ' : ''}${b} min · every online win counts`],
  [/^Başlamasına (?:(\d+) sa )?(\d+) dk · tavla, okey, batak, king ve diğer masa oyunları$/, (m, a, b) => `Starts in ${a ? a + ' h ' : ''}${b} min · backgammon, okey, batak, king and other table games`],
  [/^(.+) şampiyonu:$/, '$1 champion:'], [/^\((\d+) puan\)( · sensin! 🎉)?$/, (m, p, s) => `(${p} points)${s ? ' · that’s you! 🎉' : ''}`],
  [/^(\d+) \/ (\d+) XP$/, '$1 / $2 XP'], [/^Bugünkü bulmaca seni bekliyor · yeni bulmacaya (.+)$/, 'Today’s puzzle is waiting · next puzzle in $1'],
  [/^Seriyi sürdürmek için yarın gel · yeni bulmacaya (.+)$/, 'Come back tomorrow to keep your streak · next puzzle in $1'], [/^Yarın yeni bulmaca · yeni bulmacaya (.+)$/, 'New puzzle tomorrow · next in $1'],
  [/^🔔 Hatırlatıcı açık · (.+)$/, '🔔 Reminder on · $1'], [/^(\d+) gün önce$/, '$1 days ago'], [/^🎉 Yeni rekor: (.+)$/, '🎉 New record: $1'], [/^🎮 Rozet: (.+)$/, (m, a) => '🎮 Badge: ' + (SOZ[a] || a)]
];
const cevir = s => { const k = s.trim(); if (!k) return null; let v = SOZ[k]; if (v == null) for (const [r, f] of DESEN) if (r.test(k)) { v = k.replace(r, f); break; } return v == null || v === k ? null : s.replace(k, v); };
const ATR = ['placeholder', 'title', 'aria-label'];
const atla = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || (e.closest('#gameMount') && !e.closest('.seri-kutu')) || e.closest('script,style,textarea'); };
function gez(kok) {
  if (kok.nodeType === 3) { if (!atla(kok)) { const v = cevir(kok.nodeValue); if (v != null) kok.nodeValue = v; } return; }
  if (kok.nodeType !== 1 || atla(kok)) { if (kok.nodeType === 1 && kok.querySelectorAll) kok.querySelectorAll('.seri-kutu').forEach(gez); return; }
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n = kok;
  do { if (n.nodeType === 1) { if (atla(n)) continue; ATR.forEach(a => { const x = n.getAttribute(a); if (x) { const v = cevir(x); if (v != null) n.setAttribute(a, v); } }); }
    else if (!atla(n)) { const v = cevir(n.nodeValue); if (v != null) n.nodeValue = v; } } while ((n = w.nextNode()));
}
const bas = () => {
  gez(document.body); document.title = 'Game Garden – Free Mini Games in Your Browser | erdevelop';
  new MutationObserver(L => L.forEach(m => { if (m.type === 'characterData') gez(m.target); else if (m.type === 'attributes') gez(m.target); else m.addedNodes.forEach(gez); }))
    .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
};
if (document.body) bas(); else document.addEventListener('DOMContentLoaded', bas);
})();
