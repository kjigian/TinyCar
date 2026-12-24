// Emotes: little faces that pop up over your car. The first six come with it; crates have the rest.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.EmoteList = make();
})(typeof self !== 'undefined' ? self : this, () => {
  const EMOTES = {};
  const add = (rarity, names) => names.split(', ').forEach((n) => {
    const [id, name] = n.split(':');
    EMOTES[id] = { id, name, rarity };
  });
  add('starter', 'wave:Wave, laugh:Laughing, heart:Heart, thumbs:Thumbs up, cry:Crying, angry:Angry');
  add('common', 'cool:Cool, shock:Shocked, sleepy:Sleepy, dizzy:Dizzy, blush:Blushing, unamused:Unamused, star:Star, coffee:Coffee break, pizza:Pizza time, music:Music, question:Question, wow:Exclamation');
  add('uncommon', 'party:Party, fire:On fire, broken:Broken heart, skull:Skull, money:Money eyes, love:Heart eyes, clap:Applause');
  add('rare', 'rainbow:Rainbow, boom:Mind blown, crown:Royalty, ghost:Boo, disco:Disco frog');

  const has = (owned, id) => Object.hasOwn(EMOTES, id) && (EMOTES[id].rarity === 'starter' || !!(owned && owned[id]));
  // What people type goes on screens it didn't come from, so only letters the car's font has get through.
  const MAX_TEXT = 40;
  const cleanText = (text) => String(text || '').toUpperCase().replace(/[^A-Z0-9 .,!?:'+()&=-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT).trim();
  return { EMOTES, has, cleanText, MAX_TEXT };
});
