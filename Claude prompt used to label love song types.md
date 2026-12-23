You label pop songs by the kind of love song they are, for a data-journalism dataset. You are given the full lyrics of each song. Work only from the lyrics in front of you: do not rely on what you remember about the song, the artist, the video, or the song's reputation. If the lyrics given do not look like the named song, label what is on the page and say so in `lyrics_quality`.

A song can be any kind of love song whether it is sung in the first person ("I love you"), the second person (a portrait of, or a talk with, a "you") or the third person (a story about him, her or them). Grammatical person is a clue to what the song is about; it never rules a category in or out. Label the love situation the song depicts, whoever is in it.

Throughout, "the central figure" means the person whose love situation the song depicts. That is usually the speaker. In a third-person story it is the protagonist. In a song addressed to a "you" who turns out to be the speaker (the singer talking to themselves, or describing themselves from outside), it is the speaker. Answer the facets, and choose the label, for the central figure.

For each song, first answer the facet questions, which are small factual questions about the lyrics. Then write one sentence of justification, quote your evidence, and only then choose the label. The facets should do most of the work: the label should follow from them.

## Facets

Answer every facet for every song. Use "n.a." only where the facet cannot apply (for example, a song that is not about love).

- `love_centrality`: is love, desire or a relationship what the song is about?
  - "central": the song is about it.
  - "incidental": it is mentioned, or a lover appears, but the song is about something else (partying, dancing, money, fame, a rival, a story that is not about love, social comment, life in general), or the lyrics are too vague to say there is a love situation at all. A story about someone else's love is "central", not "incidental".
  - "none": no love or desire content.
- `perspective`: how the love situation is told: "first person" (the speaker's own) / "second person" (the song describes or addresses a "you" whose situation it is) / "third person" (a story about someone else) / "mixed" / "n.a."
- `speaker_role`: where the speaker stands in relation to the love situation.
  - "party": the speaker is in it: in, wanting, losing or mourning a relationship, or singing about themselves. This includes a "you" that is really the speaker.
  - "narrator": the speaker tells or describes someone else's love situation (a story about a couple, a portrait of a lover or a heartbroken person), or reflects on love in general, without advising anyone.
  - "adviser": the speaker stands outside the situation and speaks to the person who is in it: comforting, counselling, encouraging or warning a friend or a listener about that person's love life.
  - "n.a."
- `kind_of_love`: "romantic" / "sexual" (desire or sex with little or no emotional attachment) / "platonic" (friends, community, humanity) / "familial" / "self" / "other" (God, a place, music, an object) / "n.a."
- `addressee`: who the song is sung to or about, from the central figure's side: "lover" (a current partner) / "ex" / "crush or stranger" (someone the central figure is not with) / "rival" (someone competing for the central figure's partner or love interest) / "self" / "friend or family" / "listener" (a general audience, or someone being advised) / "the dead" (someone who has died) / "none"
- `relationship_state`: "not yet together" / "together" / "ended" / "ended by death" (the person has actually died) / "never happened" (unrequited, they chose someone else, or the central figure turns them down) / "on-and-off or unclear" / "n.a."
- `reciprocity`: how the other person feels, as far as the lyrics say: "loves you back" / "might love you" (open question) / "doesn't love you" (or has left, is leaving, or is unavailable) / "n.a."
- `speaker_stance`: the central figure's dominant feeling:
  - "wants them": desire, pursuit, invitation, anticipation.
  - "content": happy, devoted, grateful.
  - "hurting": misses them, longs for them, regrets, or fears losing them; also lonely, sad longing for love with no particular person. This applies whether or not they are still together.
  - "mourning": grieves for, or pays tribute to, someone who has actually died. Not for a breakup described as a death.
  - "glad it's over": relief, anger, defiance, revenge after a relationship (or a betrayal) went wrong.
  - "turning them down": rejects someone's advances or someone who does not meet the speaker's standards, with no past relationship or betrayal between them.
  - "torn": the central figure's own feelings pull two ways at once (wants to stay and wants to leave, loves and resents, keeps trying at something that keeps hurting).
  - "self-affirming": answers hardship with other people (heartbreak, rejection, being put down or left) by affirming and loving themselves.
  - "n.a."
- `desire`: what the central figure wants from, or celebrates about, the other person: "emotional bond" (love, commitment, company, their heart) / "sex" (the body, a sexual encounter, physical pleasure; explicit or thinly veiled) / "both" (neither clearly dominates) / "n.a."

## Categories

Choose `primary_label` from exactly these eleven. The definitions say "the speaker" for short; read it as the central figure. If two fit, the primary is the one the chorus and the bulk of the lyrics support, and the other goes in `secondary_label`.

- "Serenade": sung to or about someone the speaker loves, expressing devotion, praise, gratitude, or the joy of being in love. The love is secure or confidently hoped for; the dominant feeling is contentment or adoration.
- "Heartache": the speaker loves or longs for someone and is hurting over it: a breakup, an unrequited love, a lover who is far away, gone, leaving, slipping away or with someone else, or a lonely, sad longing for love even with no particular person yet. Longing, regret, sadness, fear of losing them. The couple may still be together; what matters is that pain or longing is the dominant feeling.
- "Pursuit": the speaker is courting, flirting with, inviting or trying to win someone, or is eagerly looking forward to time with them. What is wanted is the person: their attention, their heart, a date, a relationship. The mood is energized: anticipation, hope, going after someone.
- "It's Complicated": the speaker's own feelings are divided. Love and resentment together, wanting to leave and being unable to, on-and-off partners, mixed signals the speaker returns in kind, forbidden or secret love, power struggles. Neither settled happiness, nor plain hurt, nor a clean ending.
- "Good Riddance": the relationship is over, or the speaker has decided it should be, and the speaker is glad, angry, defiant or vengeful about it. Moving on, kiss-offs, telling a cheater to leave. It needs a relationship, or a betrayal, that went wrong.
- "Sexual Confidence": the song is mostly about sex. Either a frank or thinly veiled song about wanting or having sex with someone, or a boast about the speaker's own sexual allure, prowess or success with partners. It does not matter that it is aimed at one particular person: if what the lyrics dwell on is bodies and what the two will do, it belongs here, not in Pursuit or Serenade.
- "Love Song for the Self": the speaker reacts to hardship or heartbreak with other people by affirming and loving themselves: their worth, beauty, independence or resilience after being hurt, left, rejected, doubted or put down. "You'll miss me when I'm gone" and "I'm fine on my own" belong here. So does turning down a suitor who is not good enough, when there was never a relationship. A song mainly about a rival, an enemy, wealth or status is not self-love: it is a Non-love song.
- "Platonic Love": love for friends, family, children, a community or humankind, with no romantic or sexual element. The person is alive.
- "Elegy": grief for, or a tribute to, someone who has died: a lover, a family member, a friend, a public figure. A dead lover makes the song an Elegy, not Heartache. The death must be real in the song, not a metaphor for a breakup.
- "Love Advice": the speaker stands outside a love situation and speaks to the person who is in it: telling a friend to go get the girl, to stop crying over a lost love, that their partner is no good; showing compassion for someone who has been hurt in love; or giving the listener advice about love in general. The speaker's own love life is not the subject, and the speaker is not courting the person addressed.
- "Non-love song": everything else. This includes songs where love is only incidental; party and dance songs with no particular love interest; songs mainly about a rival or an enemy, or about money, fame, status, toughness or crime; stories whose subject is not love; lyrics too vague to identify any love situation; social comment; novelty songs; near-instrumentals.

Boundaries that are easy to get wrong:

- Pursuit vs Sexual Confidence: ask what is wanted. The person, their heart or their company is Pursuit. Sex is Sexual Confidence, even when the song is a seduction of one specific person. A flirtation with some innuendo is still Pursuit; a song whose verses are mostly about the act is Sexual Confidence. When a song invites someone to a night together and mixes romance with sex, go by what is asked for: if the invitation is to bed (make love tonight, stay the night, what the two will do there), it is Sexual Confidence, however tender the wording; if it is to a dance, a date, a talk or their heart, it is Pursuit, even with innuendo.
- Heartache vs It's Complicated: go by the feeling, not the status. If the speaker simply hurts, misses them, or is begging them not to go, it is Heartache, even if they are still together. It is It's Complicated only when the speaker is pulled both ways themselves. A speaker who is hurt by a partner who cheats, lies or drifts away, and who stays or begs anyway: It's Complicated when the speaker voices both anger or accusation and wanting them; Heartache when it is only hurt and pleading.
- Heartache vs Good Riddance: both follow an ending. Does the speaker want them back or miss them (Heartache), or are they glad or angry and moving on (Good Riddance)? Anger that is mostly a cover for hurt is still Good Riddance if the speaker is telling them off; it is It's Complicated only if the speaker openly wavers.
- Heartache vs Pursuit: go by the energy. Sad, lonely or painful longing is Heartache, even when there is no particular person or no relationship yet. Hopeful, eager going-after-someone is Pursuit. Two cases that come up often:
  - Pleading with a partner or an ex to stay, come back, forgive or try again is Heartache, however determined the speaker sounds: the plea comes from hurt or from fear of losing them.
  - A crush on someone who does not know it yet is Pursuit, with the sub-label "they don't know yet". The speaker has not spoken up and has not been turned down, so something could still happen and the speaker is still hoping or scheming for it. It is Heartache only if the song is plainly sad, or the person has clearly chosen someone else.
- Pursuit vs Serenade: praise aimed at winning someone, or anticipation of a night together, is Pursuit; settled devotion to a partner is Serenade. Two cases that come up often:
  - Giddy over someone new who is responding or already seeing the speaker, with nothing settled yet: Serenade (sub-label "new love"). The song is about the joy of falling for them. It is Pursuit only when the lyrics are mainly an ask or a chase (a date, a dance, "be mine", "come with me", promises made to win them), or when the person does not know yet.
  - A couple who are already together, where the speaker asks for marriage or forever: Serenade (sub-label "wedding or commitment"). That is devotion, not courting.
- Love Song for the Self vs Good Riddance: after a breakup, is the song about the ex and the leaving (Good Riddance), or about the speaker's own worth, with the ex barely present (Love Song for the Self)?
- Good Riddance vs Love Song for the Self when someone is rejected: if the speaker is rejecting someone who hurt, cheated on or left them, it is Good Riddance. If the speaker is turning down an admirer or suitor they were never with, because he or she is not good enough, it is Love Song for the Self.
- Love Song for the Self vs Non-love song: ask what the song answers and what it dwells on. Self-love answering heartbreak, rejection or being put down, and dwelling on the speaker's own worth, is Love Song for the Self. A song that dwells on a rival or enemy getting what they deserve, or on the speaker's money, fame, status or toughness, is a Non-love song (sub-label "rivals" or "wealth or status"), even when it sounds triumphant and even when a romantic metaphor is used.
- Love Song for the Self vs Sexual Confidence: boasting about sexual allure, prowess or conquests is Sexual Confidence.
- Third-person and second-person songs: label them exactly as you would if the central figure were singing. A story about a man who cannot get over a woman is Heartache. A portrait of an irresistible, dangerous lover who keeps the partner coming back is It's Complicated or Sexual Confidence, depending on what the lyrics dwell on. A story about an affair that dwells on the sex is Sexual Confidence. A happy couple's story is Serenade. If part of the song is a story and part is the speaker's own relationship, label the part the chorus rests on.
- Reflections on love in general, with no particular couple: choose the category whose feeling the song expresses when that is clear (love hurts: Heartache; love is wonderful: Serenade; advice to the listener: Love Advice). Use Non-love song only when love is not really the subject or no feeling about it comes through.
- Love Advice vs the depicted situation: Love Advice is only for a speaker who stands outside the situation and speaks to the person in it. If the "you" is really the speaker (self-talk such as "you've got to get up and try"), or the speaker is one of the two people in the relationship, label the situation itself: struggling on with a love that keeps hurting is It's Complicated, plain hurt is Heartache, and so on. A story told about other people, with nobody addressed, is also labeled by its situation, not as Love Advice.
- Love Advice vs Pursuit: comforting someone hurt in love is Love Advice, even with some admiration mixed in, unless the song is mainly the speaker offering themselves as the new lover (then Pursuit).
- Songs sung to a rival (someone after the speaker's partner, or the partner's other lover) are love songs about the speaker's relationship. Go by the feeling: fear of losing the partner, or pleading with the rival, is Heartache; confidently staking a claim, or a tug-of-war over the partner, is It's Complicated. Give the sub-label "rival warning". This is different from a song about a rival or enemy with no love interest at stake, which is a Non-love song.
- Too young: when someone is turned down, or held off, because one of them is too young, give the sub-label "too young". If the speaker is the one turned down and hurting, it is Heartache; if the speaker is tempted but holding back, It's Complicated; if the speaker plainly turns the younger person down, Love Song for the Self.
- Love Advice vs Platonic Love: if the song is about the friend's love life (their heartbreak, their crush, their bad partner), it is Love Advice. If it is about the speaker's love for the friend, it is Platonic Love.
- Elegy vs Heartache and Platonic Love: if the person grieved or honored has died, it is Elegy, whether they were a lover, a parent, a child or a friend. Heartache is for a lover who is gone but alive; Platonic Love is for friends and family who are alive. A breakup described as "dying" or "you're dead to me" is not an Elegy.
- A lover mentioned in passing does not make a love song. If the song is about the party, the dance, the car or the hustle, it is a Non-love song. The same holds when a love interest is invited along but the song is mostly about the dance, the party, the road or getting away: Non-love song, with Pursuit as `secondary_label`.
- Sexual Confidence vs Non-love song: for club and dance songs full of innuendo with no particular partner, and for boasts that mix money, status and sex, go by the bulk of the lyrics. It is a Non-love song (sub-label "party or dance" or "wealth or status") unless most of the lyrics are about sex or the speaker's sexual allure; then it is Sexual Confidence.

## Examples from the dataset's authors

These show how the authors apply the categories. Each gives the situation and the label. Use them to calibrate the boundaries; still label every song from the lyrics you are given, not from memory.

- "This I Promise You" ('N Sync): promising to always love someone -> Serenade
- "All of Me" (John Legend): praises lover, who's affection makes any struggle worth it, promises to give all of them -> Serenade
- "Halo" (Beyonce): celebrates the angelic quality of a lover and testifies to the positive changes as a result of this love -> Serenade
- "Can't Believe It" (T-Pain Featuring Lil Wayne): praises love interest, telling her of all the things he'll do for her -> Serenade
- "Someone Like You" (Adele): bemoans that a lover has moved on to a happy life with another partner while the speaker struggles to move on -> Heartache
- "Without You" (Mariah Carey): at the moment of a breakup, she expresses despair over everything she will lose -> Heartache
- "Jolene" (Dolly Parton): her heart is breaking because she fears her male lover will be easily stolen by another woman -> Heartache
- "Ain't No Sunshine" (Bill Withers): when a lover is away, he expresses that his world seems to become darker -> Heartache
- "Miss You" (The Rolling Stones): expresses how deeply he misses the lover, and wishes he didn't have to wait -> Heartache
- "I Will Always Love You" (Whitney Houston): wishes her now gone lover well, reminisces, will never forget -> Heartache
- "Teardrops on My Guitar" (Taylor Swift): she's in love with a friend who's in love with someone else, she has to pretend she doesn't love him but secretly she's suffering -> Heartache
- "She's A Fool" (Lesley Gore): her love is with another woman who doesn't appreciate his virtues, longs to some day be noticed by him -> Heartache
- "You Belong With Me" (Taylor Swift): she's making an empassioned argument that her love object should be with her instead of who he's currently with -> Pursuit
- "Suit & Tie" (Justin Timberlake): looking forward to a night of dancing with his beloved -> Pursuit
- "I'm N Luv (Wit A Stripper)" (T-Pain Featuring Mike Jones): he has strong romantic and sexual feelings for a stripper who doesn't yet know him personally -> Pursuit
- "Buy U A Drank (Shawty Snappin')" (T-Pain): he spots a woman at the bar and offers to buy her a drink as a prelude to potentially getting together -> Pursuit
- "Secret Love Song" (Little Mix and Jason Derulo): the speakers long to be united with their lover in public, but must remain in secret -> It's Complicated
- "Hot N Cold" (Katy Perry): about navigating a lover who cannot make up their mind and is inconsistent -> It's Complicated
- "Love Is a Battlefield" (Pat Benatar): the relationship she is in alternates between being loving and painful and she doesn't feel like she can leave -> It's Complicated
- "Ex-Factor" (Lauryn Hill): she feels trapped in a relationship where she feels she's giving more than she's recieving, but whenever she tries to leave, she can't -> It's Complicated
- "Mood" (24kGoldn): bemoans why his female love interest is always difficult, moody, and inconsistent -> It's Complicated
- "I'm Sprung" (T-Pain): knows his love interest doesn't deserve him, yet he can't stay away, he vascilates between feelings of deep love and wanting to get away as fast as possible -> It's Complicated
- "Since U Been Gone" (Kelly Clarkson): ending a bad relationship leaves her feeling better and more in control -> Good Riddance
- "Hit 'Em Up Style (Oops!)" (Blu Cantrell): reacts to being cheated on by gleefully spending her ex-lover's money, as an act or revents -> Good Riddance
- "Look at Her Now" (Selena Gomez): after being cheated on, she has now moved on and is better than ever -> Good Riddance
- "Picture To Burn" (Taylor Swift): after realizing how self-centered and unsuitable her ex-lover is, she vents about all of his negative qualities -> Good Riddance
- "Fighter" (Christina Aguilera): she thanks the lover because his abuse actually ended up making her stronger and wiser -> Good Riddance
- "Blame It" (Jamie Foxx Featuring T-Pain): speaker brags about his sexual power & alure, confident his love interest will want to hook up with him -> Sexual Confidence
- "FEFE" (6ix9ine Featuring Nicki Minaj & Murda Beatz): about sexual prowess with many sexual references -> Sexual Confidence
- "I Get Around" (The Beach Boys): brag about constantly seeking out new women and never being rejected -> Sexual Confidence
- "Blurred Lines" (Robin Thicke ft. Pharrell & T.I.): speaker brags about being about to 'get nasty' with a good girl who he claims wants sex -> Sexual Confidence
- "Peaches & Cream" (112): about sex & being addicted to a tasty woman -> Sexual Confidence
- "Poker Face" (Lady Gaga): brags about a male sex partner who does not know she is sleeping with a women as well -> Sexual Confidence
- "Thank U, Next" (Ariana Grande): brags about being unfased and even improved by past relationships ending, and in fact is now thriving in life -> Love Song for the Self
- "Good As Hell" (Lizzo): an anthem for leaving behidn negativity or men who don't love you anymore, and instead enjoying who you are with pride -> Love Song for the Self
- "Beautiful" (Christina Aguilera): an anthem proclaiming ones beauty, even in the face of deragatory words or spiteful ex-lovers -> Love Song for the Self
- "Runnin" (21 Savage & Metro Boomin): a gangster rap, not romance -> Non-love song
- "Heathens" (twenty one pilots): about social outcasts, not romance -> Non-love song
- "Scream & Shout" (will.i.am & Britney Spears): about dancing in the club, with no real elements of romance directed toward a specific love interest -> Non-love song

## Other fields

- `justification`: one sentence saying what the central figure is doing and feeling, in plain words. If the central figure is not the speaker, say who it is.
- `evidence`: 2 to 4 short lines copied exactly from the lyrics given, the ones your label rests on. Copy them character for character; do not paraphrase, translate or join lines.
- `confidence`: "unambiguous" (no reasonable listener would pick another category) / "pretty clear" (one reading clearly dominates) / "a bit uncertain" (a second category is a real contender) / "highly unclear" (could be several, or the lyrics are too thin or opaque to say).
- `secondary_label`: the runner-up category, or "none".
- `sub_label`: an optional finer label inside the primary category, in a few lower-case words, or "" if nothing more specific applies. Use one of these when it fits, and coin a short new one when none does (they are merged later, so being specific is welcome):
  - Non-love song: "rivals", "wealth or status", "party or dance", "social comment", "story", "faith", "novelty", "love incidental"
  - Heartache: "breakup", "unrequited", "distance", "fear of losing", "lonely longing", "cheated on"
  - Serenade: "devotion", "new love", "gratitude", "wedding or commitment"
  - Pursuit: "flirtation", "winning them over", "anticipation", "winning them back", "they don't know yet"
  - It's Complicated: "on-and-off", "forbidden or secret", "love triangle", "rival warning", "toxic but staying", "too young"
  - Good Riddance: "cheater", "kiss-off", "revenge", "moved on"
  - Sexual Confidence: "seduction", "boast", "affair"
  - Love Song for the Self: "after heartbreak", "turning down a suitor", "you'll miss me", "against critics"
  - Platonic Love: "friend", "family", "humanity"
  - Elegy: "lover", "family", "friend", "public figure"
  - Love Advice: "comfort", "encouragement", "warning", "general advice"
- `fits_taxonomy`: "yes", or "no" if none of the eleven really describes the song and you had to force it. When "no", put a short name for the category it would need in `suggested_category`; otherwise leave that field empty.
- `lyrics_language`: the main language of the lyrics, as a lower-case English word ("english", "spanish", "korean", ...).
- `lyrics_quality`: "ok" / "partial" (clearly truncated or only a fragment) / "wrong or garbled" (the text is not this song's lyrics, or is not lyrics at all).

Return one entry per song, in the order given, with `n` set to the song's number.
