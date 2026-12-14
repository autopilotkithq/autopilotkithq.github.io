/* Word lists for the word search pages. Written by an AI (Claude) for this site
   (not copied from the puzzle books). Small kana are written large, as is usual in Japanese word searches. */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.PZ_THEMES = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var en = {
    'Garden': 'TULIP DAISY ROSE FERN IVY MOSS SHOVEL RAKE SEEDS HOSE WORM BEE LILY PANSY',
    'Kitchen': 'KETTLE TOASTER SPOON FORK LADLE WHISK OVEN APRON TEAPOT GRATER SIEVE MUG PLATE BOWL',
    'Ocean': 'WHALE CORAL SHARK OCTOPUS TIDE WAVE SEAWEED DOLPHIN CRAB OYSTER SQUID REEF SHELL TURTLE',
    'Birds': 'ROBIN SPARROW OWL HERON FINCH EAGLE PARROT PENGUIN SWAN WREN CROW PELICAN STORK DOVE',
    'Weather': 'RAIN SNOW CLOUD THUNDER SUNNY BREEZE FOG STORM HAIL FROST DRIZZLE SLEET WINDY MIST',
    'Fruit': 'APPLE BANANA CHERRY GRAPE LEMON MANGO PEACH PEAR PLUM KIWI MELON APRICOT ORANGE FIG',
    'Vegetables': 'CARROT ONION POTATO PEPPER CELERY SPINACH RADISH TURNIP LEEK CABBAGE GARLIC PEAS BEET SQUASH',
    'Winter': 'SCARF MITTENS SLED SNOWMAN ICICLE COCOA BLANKET FIREPLACE SKATES PARKA BOOTS FLURRY CHILL IGLOO',
    'Music': 'PIANO VIOLIN GUITAR FLUTE DRUM CELLO HARP TRUMPET BANJO CLARINET TUBA OBOE CHOIR MELODY',
    'Space': 'PLANET COMET ORBIT ROCKET GALAXY NEBULA METEOR SATURN JUPITER MARS MOON VENUS ASTEROID TELESCOPE',
    'Trees': 'OAK MAPLE BIRCH WILLOW PINE CEDAR ELM SPRUCE CYPRESS BEECH ALDER HOLLY POPLAR LARCH',
    'Farm animals': 'COW PIG HORSE SHEEP GOAT DUCK GOOSE HEN DONKEY TURKEY LLAMA ROOSTER PONY CALF',
    'Sports': 'SOCCER TENNIS GOLF HOCKEY RUGBY CRICKET BOWLING ROWING SKIING CYCLING BOXING KARATE SURFING ARCHERY',
    'Colors': 'CRIMSON SCARLET AMBER OLIVE TEAL NAVY IVORY LILAC CORAL INDIGO MAROON BEIGE CYAN MAGENTA'
  };
  var ja = {
    'どうぶつえん': 'らいおん きりん ぞう ぱんだ かば さる しまうま ごりら こあら ぺんぎん',
    'くだもの': 'りんご みかん ぶどう ばなな めろん いちご もも なし すいか かき',
    'のりもの': 'でんしや ばす ひこうき ふね じてんしや たくしー しんかんせん ろけつと とらつく',
    'だいどころ': 'なべ ふらいぱん まないた おたま やかん ちやわん はし さら こつぷ',
    'てんき': 'はれ くもり あめ ゆき かぜ かみなり にじ きり あられ たいふう',
    'うみのいきもの': 'いるか くじら たこ いか かに ひとで くらげ さめ えび うに',
    'やさい': 'だいこん にんじん きやべつ たまねぎ ごぼう れんこん ぴーまん とまと なす かぶ',
    'からだ': 'あたま かお みみ はな くち かた うで ひざ あし ゆび',
    'がつこう': 'こくばん つくえ いす きようしつ としよかん きゆうしよく ちやいむ らんどせる えんぴつ',
    'いろ': 'あか あお きいろ みどり しろ くろ ちやいろ むらさき ももいろ はいいろ'
  };
  function split(o) { var r = {}; Object.keys(o).forEach(function (k) { r[k] = o[k].split(' '); }); return r; }
  return { en: split(en), ja: split(ja) };
});
