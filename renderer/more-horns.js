// Forty-eight more horns. horn(id, what it says, picture). How they sound is in horns.js.
(() => {
  const { horn, rows } = More;

  // ==================== common ====================
  horn('pig', 'OINK OINK', rows('.kk....kk.', 'kPpkkkkpPk', '.kppppppk.', 'kppkppkppk', 'kppppppppk', 'kppPPPPppk', 'kppPkkPppk', 'kppPPPPppk', '.kppppppk.', '..kkkkkk..'));
  horn('goat', 'MEHEHEH', rows('.kk....kk.', '.kSk..kSk.', '..kkkkkk..', 'kkwwwwwwkk', 'kwkwkkwkwk', '.kkwwwwkk.', '..kwppwk..', '..kwwwwk..', '...kwwk...', '...kssk...', '....ss....'));
  horn('horse', 'NEIGH', rows('...k.k.....', '..kDkDk....', '.kDDnnnk...', 'kDDnnnnnk..', 'kDnnwknnnk.', 'kDnnnnnnnnk', 'kDDnnkkttnk', 'kDDnnk.kktk', 'kDnnnnk..k.', 'knnnnnk....'));
  horn('mouse', 'SQUEAK', rows('.kk....kk.', 'ksskkkkssk', 'kspsssspsk', '.kssssssk.', '.kskssksk.', '.ksskkssk.', '..kspssk..', '...kkkk...'));
  horn('bird', 'TWEET TWEET', rows('...kkkk...', '..kbbbbk..', '.kbbkbbkoo', '.kbbbbbkk.', 'kBbbbrrk..', 'kBBbbrrk..', '.kkbbrk...', '...kkk....', '...o.o....'));
  horn('owl', 'HOO HOO', rows('k........k', 'kkkkkkkkkk', 'knwwnnwwnk', 'knwknnkwnk', 'knwwoownnk', 'kNtttttTNk', 'kNttTttTNk', '.kNttttNk.', '..kkkkkk..'));
  horn('bee', 'BZZZZT', rows('...cc.cc....', '..cCCcCCc...', '..cCCcCc....', '.kkkkkkkk...', 'kykkyykkyk..', 'kykkyykkykk.', 'kykkyykkyyk.', '.kkkkkkkkk..'));
  horn('crow', 'CAW CAW', rows('...kkkk.....', '..kKKKKk....', '.kKKwKKkkk..', '.kKKKKkSSSk.', 'kKKKKKKkkk..', 'kKKVVKKk....', 'kKVVVKk.....', '.kkkkk......', '..S.S.......'));
  horn('kazoo', 'BRRZZT!', rows('....kkk....', '...kyyyk...', 'kkkkyKykkk.', 'krrrrrrrrrk', 'krwwrrrrrrk', 'kdddddddddk', '.kkkkkkkkk.'));
  horn('triangle', 'TING', rows('.....k.....', '....kSk....', '....kSk....', '...kS.Sk...', '...kS.Sk...', '..kS...Sk..', '..kS...Sk..', '.kS..rrSk..', '.kSSSSSrrk.', '.kkkkkkkrr.'));
  horn('drum', 'BA DUM TSS', rows('n........n.', '.n......n..', '..nkkkkn...', '.kkwwwwkk..', 'kwwwwwwwwk.', 'kkkkkkkkkk.', 'krrrrrrrrk.', 'kryrryrryk.', 'krrrrrrrrk.', '.kkkkkkkk..'));
  horn('clap', 'CLAP CLAP', rows('y...y...y..', '.y..kk.y...', '...kuukk...', '..kuukuuk..', '..kuukuuk..', '.kkuukuukk.', 'kuuuukuuuuk', 'kuuuuuuuuuk', '.kuuuuuuuk.', '..kuuuuuk..', '..kkkkkkk..'));
  horn('pop', 'POP!', rows('r....y....b', '.r...y...b.', '..kkkkkkk..', '.kpppppppk.', 'y.kpwwppk.y', '..kpppppk..', '.kpppppppk.', '..kkkkkkk..', '.b...y...r.', 'b....y....r'));
  horn('sneeze', 'ACHOO!', rows('.kkkkkk....', 'kwwwwwwk...', 'kwcwwcwk...', 'kwwwwwwkk..', '.kwwwwwwwk.', 'kwwcwwcwwwk', 'kwwwwwwwwwk', 'kkkkkkkkkkk', 'kbbbbbbbbbk', 'kbBbBbBbBbk', 'kkkkkkkkkkk'));
  horn('burp', 'BUUURP', rows('...kkkk...', '...kGGk...', '...kGGk...', '..kGGGGk..', '.kGLGGGGk.', '.krrrrrrk.', '.krwwwwrk.', '.krrrrrrk.', '.kGLGGGGk.', '.kGGGGGGk.', '.kkkkkkkk.'));
  horn('ding', 'DING!', rows('....kk....', '...kSSk...', '..kkkkkk..', '.kyhyyyyk.', 'kyhyyyyyYk', 'kyyyyyyyYk', 'kkkkkkkkkk', 'kNNNNNNNNk', 'kkkkkkkkkk'));
  horn('coin', 'KA CHING', rows('..kkkkkk..', '.kyyyyyyk.', 'kyhyYYyyYk', 'kyhYyyyyYk', 'kyyyYYyyYk', 'kyyyyyYyYk', 'kyyyYYyyYk', '.kyyyyYYk.', '..kkkkkk..'));
  horn('squeak', 'SQUEAKY', rows('..kk....kk..', '.kwwkkkkwwk.', 'kwwwwwwwwwwk', '.kkwwwwwwkk.', '.kkwwwwwwkk.', 'kwwwwwwwwwwk', '.kwwkkkkwwk.', '..kk....kk..'));
  horn('hiccup', 'HIC!', rows('.kk....kk.', 'kwwkkkkwwk', 'kwkkggkkwk', 'kggggggggk', 'kgggkkgggk', 'kggkrrkggk', 'kggkrrkggk', '.kggkkggk.', '..kkkkkk..'));
  horn('foghorn', 'HOOOONK', rows('........kk', '......kkyk', 'kkk.kkyyyk', 'kSkkrryyyk', 'kSSrrryyyk', 'kSkkrryyyk', 'kkk.kkyyyk', '......kkyk', '........kk'));
  horn('marimba', 'BING BONG', rows('....n....n.', '....nn..nn.', 'k.k..r..r.k', 'rkokykgkbkv', 'rkokykgkbkv', 'rkokykgkbkv', 'rkokykgkbk.', 'rkokykgkk..', 'rkokykkk...', 'k.k.k......'));
  horn('snore', 'ZZZZZ', rows('.......vvv', '........v.', '.......v..', 'vvvvvv.vvv', 'vvvvvv....', '...vvv....', '.vvv......', 'vvvvvv....', 'vvvvvv....'));

  // ==================== uncommon ====================
  horn('harmonica', 'WAH WAH', rows('kkkkkkkkkkkkk', 'kSssssssssssk', 'kkkkkkkkkkkkk', 'krkrkrkrkrkrk', 'krkrkrkrkrkrk', 'kkkkkkkkkkkkk', 'kSSSSSSSSSSSk', 'kkkkkkkkkkkkk'));
  horn('accordion', 'OOM PAH PAH', rows('kkk.......kkk', 'krkkkkkkkkkrk', 'krrkwkwkwkrrk', 'krwkwkwkwkrkk', 'krrkwkwkwkrrk', 'krwkwkwkwkrkk', 'krrkwkwkwkrrk', 'krkkkkkkkkkrk', 'kkk.......kkk'));
  horn('guitar', 'TWANG!', rows('..........kk', '.........kDk', '........kDk.', '.......knk..', '..kkk.knk...', '.krrrknk....', '.krrrrkkk...', '..krwrrrrk..', '.krrwwrrk...', 'krrrrrrk....', 'krrrrrk.....', '.kkkkk......'));
  horn('banjo', 'PLUNKA PLUNK', rows('..........kk', '.........kyk', '........knk.', '.......knk..', '..kkkkknk...', '.kwwwwnk....', 'kwwwwnwwk...', 'kwwwnwwwk...', 'kwwnwwwwk...', '.kwwwwwk....', '..kkkkk.....'));
  horn('flute', 'TOOT TWEEDLE', rows('..........kkk', '........kksSk', '......kksskk.', '....kksksk...', '..kksksskk...', '.kskssSk.....', 'kssSSkk......', 'kSkkk........', 'kkk..........'));
  horn('violin', 'EEEK EEEK', rows('........kDk.', '.......kDk.y', '......kDk.y.', '..kkkkDk.y..', '.kOOODkky...', 'kOOkDOOk....', 'kOODkOk.....', '.kDOOOk.....', '.kOOOOk.....', '.y.kkk......', 'y...........'));
  horn('musicbox', 'PLINK PLINK', rows('....kpk....', '...kpppk...', '....kuk....', '...kpppk...', '..kppppPk..', '.....k.....', 'kkkkkkkkkkk', 'kvvyvvvyvvk', 'kvyvyvyvyvk', 'kVVyVVVyVVk', 'kkkkkkkkkkk'));
  horn('siren', 'WEE OOO', rows('y...kkk...y', '.y.krrrk.y.', '..krwrrrk..', 'y.krwrrdk.y', '..krrrrdk..', '..krrrddk..', '.kkkkkkkkk.', '.kSSSSSSSk.', '.kkkkkkkkk.'));
  horn('telegraph', 'DIT DIT DAH', rows('.....kk.....', '....kKKk....', '.....kk.....', '..kkkkkkkkk.', '..kyyyyyyyk.', '..kkkkkkkkk.', '....kSk.kk..', 'kkkkkkkkkkkk', 'knnnnnnnnnnk', 'kkkkkkkkkkkk'));
  horn('modem', 'KSSHHH BONG', rows('.k........k.', '.k........k.', '.k........k.', 'kkkkkkkkkkkk', 'kessssssssSk', 'kegrgysssSSk', 'kesssssKKKSk', 'kSSSSSSSSSSk', 'kkkkkkkkkkkk'));
  horn('elephant', 'BRRAAAP!', rows('..kkkkkk.....', '.kSSSSSSkkk..', 'kSSssSSSSSSk.', 'kSspsSkSSSSSk', 'kSspsSSSSkkSk', 'kSSssSSSwk.kk', '.kSSSSSkk....', '.kSkkSSk.....', '.kkk.kkk.....'));
  horn('monkey', 'OOH OOH AH AH', rows('...kkkkkk...', '..knnnnnnk..', 'kknllnnllnkk', 'klkllkkllklk', 'kkkllllllkkk', '..kllllllk..', '..klkkkklk..', '...kllllk...', '....kkkk....'));
  horn('lion', 'ROOOAR', rows('..kkkkkkkk..', '.kOOOOOOOOk.', 'kOOyyyyyyOOk', 'kOykyyyykyOk', 'kOyyyyyyyyOk', 'kOyywkkwyyOk', 'kOOywwwwyOOk', '.kOOykkyOOk.', '..kOOOOOOk..', '...kkkkkk...'));
  horn('dolphin', 'EEE EEE EEE', rows('......kk.....', '...kkkbkkk...', '.kkbbbbbbbkk.', 'kbbbbbbbkbbbk', 'kbbwwwwwwwkk.', '.kkwwwwkkk...', 'kbk.kkBk.....', 'kk....kk.....'));
  horn('alarm', 'WAKE UP!', rows('kkkkkkkkkkkkk', 'kKKKKKKKKKKKk', 'kKrKrrKrrKrKk', 'kKrKKrKKrKrKk', 'kKrKrrKrrKrKk', 'kKrKKrKKrKrKk', 'kKrKrrKrrKrKk', 'kKKKKKKKKKKKk', 'kkkkkkkkkkkkk', '.kk.......kk.'));
  horn('slide', 'WHEEEOOOP', rows('.kkkkkkkk.....', 'kwwkwwwwwkkkkk', 'kwkkwwwwwSSSSk', 'kwwwwwwwwkkkkk', '.kkkkkkkk.....'));

  // ==================== rare ====================
  horn('organ', 'DUN DUN DUUUN', rows('....kk.kk....', '..kkyykyykk..', 'kkyykyykyykkk', 'kykyykyykykyk', 'kykyykyykykyk', 'kykyykyykykyk', 'kkkkkkkkkkkkk', 'knwkwkwwkwknk', 'knnnnnnnnnnnk', 'kNNNNNNNNNNNk', 'kkkkkkkkkkkkk'));
  horn('gong', 'GONNNNNG', rows('kkkkkkkkkkkkk', 'krrrrrrrrrrrk', 'kkkkSkkkSkkkk', '.kk.kkkkk.kk.', '.rkkyyyyykkr.', '.rkyyhhyyYkr.', '.rkyyhhyyYkr.', '.rkkyyyyYkkr.', '.r..kkkkk..r.', 'kkk.......kkk'));
  horn('theremin', 'WOOOEEEOOO', rows('..........y..', '..........y..', '..........y..', 'yyyy......y..', 'y..y......y..', 'yyykkkkkkkkkk', '...knnnnnnnnk', '...kTyTTTTyTk', '...kNNNNNNNNk', '...kkkkkkkkkk', '......kk.....', '.....kkkk....'));
  horn('bagpipes', 'WHEEEEZE', rows('k..k..k......', 'n..n..n......', '.n..n.n......', '.n..n.n......', '.kkkkkkkk....', 'kgrgrgrgrkkk.', 'krgrgrgrgrnnk', 'kgrgrgrgrkkk.', '.kkkkkkkk....', '.....n.......', '.....nk......'));
  horn('wobble', 'WUB WUB WUB', rows('kkkkkkkkkk', 'kKKKKKKKKk', 'kKKkkkkKKk', 'kKkvvvvkKk', 'kKkvppvkKk', 'kKkvppvkKk', 'kKkvvvvkKk', 'kKKkkkkKKk', 'kKKKKKKKKk', 'kkkkkkkkkk'));
  horn('yodel', 'YODEL AY HEE', rows('.....k.......', '....kwk......', '...kwwwk..k..', '..kwwswwkkwk.', '.kSSwSSwkwwwk', 'kSSSSSSSkSwSk', 'kSSSSSSSSkSSk', 'kgggggGggggGk', 'kkkkkkkkkkkkk'));
  horn('mariachi', 'AY AY AY!', rows('....kkkkk....', '...ktttttk...', '...ktrtrtk...', '...ktttttk...', 'kk.krrrrrk.kk', 'ktkkygygykktk', 'kttttttttttTk', '.kkTTTTTTTkk.', '...kkkkkkk...'));
  horn('spaceship', 'VWOOOOM', rows('......kk.....', '.....kwwk....', '....kwwwwk...', '....kwccwk...', '....kwccwk...', '....kwwwwk...', '..kkrwwwwrkk.', '.krrkwwwwkrrk', '.kkk.kkkk.kkk', '......oy.....', '......y......'));
  horn('spell', 'ABRACADABRA', rows('y..y.........', '.yhy...y.....', 'yhwhy........', '.yhykk....y..', 'y..ykKk......', '....kKKk.....', '.y...kKKk....', '......kKKk...', '..y....kwwk..', '........kwk..', '.........k...'));
  horn('beatbox', 'BOOTS N CATS', rows('...kkkkk...', '..kSsSsSk..', '..ksSsSsk..', '..kSsSsSk..', '..kkkkkkk..', '...kKKKk...', '...kKKKk...', '....kKk....', '....kKk....', '....kKk....', '.....k.....'));
})();
