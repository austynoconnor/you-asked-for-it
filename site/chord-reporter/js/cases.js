/* Word list and trials. Each word is spelled out sound by sound: "c=K a=A t=-T".
   Add a trial by adding words here and a new entry in CASES. */
(function (root) {
  const Steno = typeof module !== 'undefined' ? require('./steno.js') : root.Steno;

  const RAW = {
    // case 1
    the:'the=-T', at:'a=A t=-T', cat:'c=K a=A t=-T', sat:'s=S a=A t=-T', hat:'h=H a=A t=-T', rat:'r=R a=A t=-T',
    hot:'h=H o=O t=-T', pot:'p=P o=O t=-T', top:'t=T o=O p=-P', stop:'s=S t=T o=O p=-P', that:'th=TH a=A',
    // case 2
    has:'h=H a=A s=-S', us:'u=U s=-S', crab:'c=K r=R a=A b=-B', hug:'h=H u=U g=-G', hugs:'h=H u=U g=-G s=-S',
    rug:'r=R u=U g=-G', cup:'c=K u=U p=-P', tub:'t=T u=U b=-B', wet:'w=W e=E t=-T', cops:'c=K o=O p=-P s=-S',
    // case 3
    a:'a=AEU', up:'u=U p=-P', dog:'d=TK o=O g=-G', bad:'b=PW a=A d=-D', bed:'b=PW e=E d=-D', leg:'l=HR e=E g=-G',
    led:'l=HR e=E d=-D', log:'l=HR o=O g=-G', dug:'d=TK u=U g=-G', but:'b=PW u=U t=-T', bag:'b=PW a=A g=-G',
    had:'h=H a=A d=-D', hid:'h=H i=EU d=-D',
    // case 4
    i:'I=EU', it:'i=EU t=-T', is:'is=S', my:'m=PH y=EU', did:'d=TK i=EU d=-D', pig:'p=P i=EU g=-G', wig:'w=W i=EU g=-G',
    big:'b=PW i=EU g=-G', fell:'f=TP e=E ll=-L', met:'m=PH e=E t=-T', flip:'f=TP l=HR i=EU p=-P', let:'l=HR e=E t=-T',
    // case 5
    and:'a=A n=-PB d=-D', hen:'h=H e=E n=-PB', men:'m=PH e=E n=-PB', man:'m=PH a=A n=-PB', ten:'t=T e=E n=-PB',
    ran:'r=R a=A n=-PB', plan:'p=P l=HR a=A n=-PB', bun:'b=PW u=U n=-PB', gum:'g=TKPW u=U m=-PL', got:'g=TKPW o=O t=-T',
    ham:'h=H a=A m=-PL', him:'h=H i=EU m=-PL', not:'n=TPH o=O t=-T', no:'n=TPH o=O',
    // case 6
    duck:'d=TK u=U ck=-BG', book:'b=PW oo=AO k=-BG', took:'t=T oo=AO k=-BG', look:'l=HR oo=AO k=-BG', shook:'sh=SH oo=AO k=-BG',
    good:'g=TKPW oo=AO d=-D', back:'b=PW a=A ck=-BG', quack:'qu=KW a=A ck=-BG', check:'ch=KH e=E ck=-BG', said:'s=S ai=E d=-D', she:'sh=SH e=E',
    // case 7
    goose:'g=TKPW oo=AO se=-S', cake:'c=K a_e=AEU k=-BG', stole:'s=S t=T o_e=OE l=-L', ate:'a_e=AEU t=-T',
    gate:'g=TKPW a_e=AE t=-T', broke:'b=PW r=R o_e=OE k=-BG', like:'l=HR i_e=AOEU k=-BG', late:'l=HR a_e=AEU t=-T',
    see:'s=S ee=AOE', bike:'b=PW i_e=AOEU k=-BG', home:'h=H o_e=OE m=-PL', rode:'r=R o_e=OE d=-D',
    // case 8
    of:'of=-F', was:'w=W a=A s=-S', judge:'j=SKWR u=U dge=-PBLG', jam:'j=SKWR a=A m=-PL', van:'v=SR a=A n=-PB',
    fish:'f=TP i=EU sh=-RB', wish:'w=W i=EU sh=-RB', king:'k=K i=EU ng=-PBG', sing:'s=S i=EU ng=-PBG',
    such:'s=S u=U ch=-FP', much:'m=PH u=U ch=-FP', cheese:'ch=KH ee=AOE se=-Z'
  };

  const WORDS = {};
  for (const [word, raw] of Object.entries(RAW)) {
    const segs = raw.split(' ').map(s => {
      const [text, stroke] = s.split(/=(.*)/);
      return { text: text.replace('_e', '…e'), keys: Steno.parse(stroke) };
    });
    const keys = Steno.sort(segs.flatMap(s => s.keys));
    WORDS[word] = { word: word === 'i' ? 'I' : word, segs, keys, stroke: Steno.format(keys) };
  }

  const CASES = [
    {
      id: 'cat', who: 'Cat', charge: 'Sitting in a top hat that belongs to someone else', learn: 'K S T P H R A O',
      sounds: [
        ['K', 'K', 'One press, one sound. This key says K, as in “cat”.'],
        ['A', 'A', 'Use your left thumb. Thumbs do the middle of a word.'],
        ['-T', 'T', 'There are two Ts. The right one ends a word.'],
        ['KAT', 'cat', 'Now use all three at the same time. That is a whole word!']
      ],
      drill: ['cat', 'sat', 'hat', 'hot', 'the', 'at', 'top', 'stop', 'pot', 'rat', 'that'],
      lines: ['the cat sat', 'the cat sat at the top', 'that hat', 'the rat sat at the hot pot', 'stop the cat', 'the cat sat at the top hat'],
      quips: ['We know. We can see her.', 'Top of what, exactly?', 'Exhibit A. It is very warm.', 'Who invited the rat?', 'Nobody stops the cat.'],
      verdict: 'Guilty', sentence: 'The cat keeps the hat. Nobody was brave enough to ask for it back.'
    },
    {
      id: 'crab', who: 'Crab', charge: 'Hugging without a permit', learn: 'W E U B G S',
      sounds: [
        ['E', 'E', 'Your right thumb takes E and U.'],
        ['U', 'U', 'Right next door to E.'],
        ['-G', 'G', 'Right hand, bottom row.'],
        ['-GS', 'gs', 'Two endings at once. Stack them.']
      ],
      drill: ['hug', 'hugs', 'rug', 'cup', 'tub', 'crab', 'has', 'us', 'wet', 'cops'],
      lines: ['the crab hugs the cup', 'the crab hugs the wet rug', 'stop the hugs', 'the crab has the tub', 'the crab hugs the cops', 'the crab hugs us'],
      quips: ['The cup did not press charges.', 'I would like that rug removed.', 'Seconded.', 'He has the whole tub?', 'Officer, are you all right?'],
      verdict: 'Not guilty', sentence: 'The court finds the hugs were excellent. The crab may approach the bench.'
    },
    {
      id: 'dog', who: 'Dog', charge: 'Digging up a perfectly good bed', learn: 'D B L',
      sounds: [
        ['TK', 'D', 'There is no left hand D, so T and K team up.'],
        ['PW', 'B', 'P and W make a B. One finger can press both.'],
        ['HR', 'L', 'H and R make an L.'],
        ['TKOG', 'dog', 'Your first word built from a team.'],
        ['AEU', 'a', 'A, E and U together write the word “a”.']
      ],
      drill: ['dog', 'dug', 'bad', 'bed', 'bag', 'leg', 'log', 'led', 'up', 'a', 'but', 'had'],
      lines: ['the dog dug up the bed', 'the bad dog had a bag', 'the bag had a leg', 'but the dog led the cops', 'the dog led the cops up a log', 'the cops had a bed'],
      quips: ['The mattress is survived by two pillows.', 'What was in the bag?', 'I regret asking.', 'Led them where?', 'That is not where logs go.'],
      verdict: 'Guilty', sentence: 'The dog gets forty hours of community fetch.'
    },
    {
      id: 'pig', who: 'Pig', charge: 'Wearing the judge’s spare wig to brunch', learn: 'I M F',
      sounds: [
        ['EU', 'I', 'E and U with one thumb. On its own it writes “I”.'],
        ['PH', 'M', 'P and H, the top row.'],
        ['TP', 'F', 'T and P, right beside each other.'],
        ['PHEU', 'my', 'M plus I. Sounds matter, spelling does not.'],
        ['S', 'is', 'S alone writes “is”. Short words get shortcuts.']
      ],
      drill: ['I', 'it', 'did', 'pig', 'wig', 'big', 'hid', 'my', 'is', 'met', 'fell', 'flip', 'let'],
      lines: ['I did it', 'I hid the big wig', 'it is my wig', 'the wig fell', 'my wig did a big flip', 'I let the cops hug it', 'the pig met the wig'],
      quips: ['That was quick. We booked all day.', 'It is under her chin right now.', 'It has my name sewn in.', 'Into the hollandaise. We have photos.', 'I want to be angry, but I saw the video.', 'That explains the fingerprints.'],
      verdict: 'Guilty', sentence: 'The pig returns the wig. It has never looked better.'
    },
    {
      id: 'hen', who: 'Hen', charge: 'Running the biggest gum ring in town', learn: 'N G M',
      sounds: [
        ['TPH', 'N', 'T, P and H. The whole top row.'],
        ['TKPW', 'G', 'A square of four keys. Two fingers, both on the cracks.'],
        ['-PB', 'n', 'At the end of a word, N is P and B.'],
        ['-PL', 'm', 'At the end of a word, M is P and L.'],
        ['APBD', 'and', 'A, then the N ending, then D.']
      ],
      drill: ['hen', 'men', 'ten', 'man', 'ran', 'plan', 'bun', 'and', 'gum', 'got', 'ham', 'him', 'no', 'not'],
      lines: ['the hen had a plan', 'ten men ran the gum', 'I did not plan it', 'the hen got him a ham', 'no man got a bun', 'the hen ran and ran and ran'],
      quips: ['They always have a plan.', 'Ten? I counted nine.', 'Your name is on the plan.', 'A generous boss.', 'Now that is a crime.'],
      verdict: 'Hung jury', sentence: 'All twelve jurors were chewing something and would not say where they got it.'
    },
    {
      id: 'duck', who: 'Duck', charge: 'A library book, eleven years overdue', learn: 'OO CH SH QU CK',
      sounds: [
        ['-BG', 'k', 'At the end of a word, K is B and G.'],
        ['AO', 'oo', 'Both left thumb keys, as in “book”.'],
        ['KH', 'CH', 'K and H together.'],
        ['KW', 'QU', 'K and W. You will need this one a lot.']
      ],
      drill: ['duck', 'back', 'book', 'took', 'look', 'shook', 'good', 'she', 'said', 'check', 'quack'],
      lines: ['the duck took a book', 'she took a good look', 'look at the back', 'the book shook', 'the duck said quack', 'check it and quack back', 'quack quack quack'],
      quips: ['It was a cookbook. For soup.', 'For eleven years?', 'That is jam. I hope that is jam.', 'Books do not usually do that.', 'Let the record show: quack.', 'I will allow it.'],
      verdict: 'Guilty', sentence: 'The fine is nine thousand dollars, or one really good quack.'
    },
    {
      id: 'goose', who: 'Goose', charge: 'Cake theft in the first degree', learn: 'Long vowels',
      sounds: [
        ['AEU', 'long A', 'As in “cake”.'],
        ['OE', 'long O', 'As in “stole”.'],
        ['AOE', 'long E', 'As in “see”.'],
        ['AOEU', 'long I', 'As in “like”. Every vowel, both thumbs.']
      ],
      drill: ['goose', 'cake', 'ate', 'gate', 'late', 'stole', 'broke', 'home', 'rode', 'see', 'like', 'bike'],
      lines: ['the goose stole a cake', 'the goose broke the gate', 'she ate it at the gate', 'I like cake', 'I see no cake', 'she rode home late', 'the goose stole my bike'],
      quips: ['It was my birthday.', 'It was a very nice gate.', 'She did not even leave.', 'That is not a defense.', 'It is on your beak.', 'Rode home on what?'],
      verdict: 'Very guilty', sentence: 'The goose was sentenced to one year. The goose said no.'
    },
    {
      id: 'judge', who: 'Judge', charge: 'One van. Forty wheels of cheese. No receipt.', learn: 'J V SH CH NG',
      sounds: [
        ['SKWR', 'J', 'The whole left bottom row.'],
        ['SR', 'V', 'S and R, the two outside keys.'],
        ['-RB', 'sh', 'R and B, right hand, bottom row.'],
        ['-FP', 'ch', 'F and P, right hand, top row.'],
        ['-PBG', 'ng', 'The N ending plus G.']
      ],
      drill: ['judge', 'jam', 'van', 'cheese', 'fish', 'wish', 'such', 'much', 'king', 'sing', 'of', 'was'],
      lines: ['the judge had a van of cheese', 'it was such a big van', 'I wish it was jam', 'no fish', 'I like cheese', 'I like it that much', 'I was the king of cheese'],
      quips: ['HONK. The goose is presiding.', 'HONK. How big?', 'HONK. The goose does not believe you.', 'HONK. Noted.', 'HONK. We can smell that.', 'HONK. A tear rolls down the bench.'],
      verdict: 'Guilty', sentence: 'The goose now runs the courthouse. Cake is served at noon.'
    }
  ];

  const data = { WORDS, CASES, get: w => WORDS[w.toLowerCase()] };
  if (typeof module !== 'undefined') module.exports = data; else root.Cases = data;
})(this);
