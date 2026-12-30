import type { VocabCard } from '../types/vocab';

export function createSeedCards(referenceDate = new Date()): VocabCard[] {
  const pastDue = new Date(referenceDate.getTime() - 2 * 60 * 60 * 1000).toISOString();
  const createdBase = new Date(referenceDate.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const inTwoDays = new Date(referenceDate.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'seed-cam21-1',
      phrase: 'finely attuned to',
      meaning: 'nhạy bén cao độ với, dễ dàng cảm nhận và phản ứng với',
      contextSentence: 'Humans are finely attuned to noise, and for good reason.',
      paraphrase: 'highly sensitive and responsive to',
      source: {
        book: 'Cam 21',
        test: 'Test 1',
        skill: 'Reading',
        part: 'P2',
      },
      topics: ['Health', 'Psychology', 'Science'],
      isWritingBank: false,
      srsLevel: 1,
      nextReviewAt: pastDue,
      createdAt: createdBase,
    },
    {
      id: 'seed-cam21-2',
      phrase: 'a multitude of',
      meaning: 'vô số, hàng loạt (đi với danh từ đếm được số nhiều)',
      contextSentence:
        'When we are exposed to too much noise over the long term, however, those responses can lead to a multitude of health issues, from sleep disturbance to even cardiovascular disease.',
      paraphrase: 'a wide range of / numerous',
      source: {
        book: 'Cam 21',
        test: 'Test 1',
        skill: 'Reading',
        part: 'P2',
      },
      topics: ['Health', 'Environment', 'Urbanization'],
      isWritingBank: false,
      srsLevel: 1,
      nextReviewAt: pastDue,
      createdAt: createdBase,
    },
    {
      id: 'seed-cam21-3',
      phrase: 'jeopardises the value',
      meaning: 'làm tổn hại, đe dọa hoặc làm suy giảm giá trị của',
      contextSentence:
        'But, in fact, instead of supporting AI progress, this mindset actually jeopardises the value of machine intelligence by disregarding important AI safety principles and setting unrealistic expectations about what AI can really do for humanity.',
      paraphrase: 'undermines the worth / poses a risk to the value',
      source: {
        book: 'Cam 21',
        test: 'Test 2',
        skill: 'Reading',
        part: 'P3',
      },
      topics: ['Technology', 'AI', 'Society'],
      isWritingBank: true,
      srsLevel: 2,
      nextReviewAt: pastDue,
      createdAt: createdBase,
    },
    {
      id: 'seed-cam21-4',
      phrase: 'burgeoning sector',
      meaning: 'lĩnh vực / ngành công nghiệp đang phát triển bùng nổ',
      contextSentence:
        'We are now seeing governments pledge support to national AI initiatives and compete in a technological race to dominate the burgeoning sector of machine learning.',
      paraphrase: 'rapidly growing industry / fast-expanding field',
      source: {
        book: 'Cam 21',
        test: 'Test 2',
        skill: 'Reading',
        part: 'P3',
      },
      topics: ['Technology', 'Economy', 'Government'],
      isWritingBank: true,
      srsLevel: 1,
      nextReviewAt: pastDue,
      createdAt: createdBase,
    },
    {
      id: 'seed-cam21-5',
      phrase: 'of paramount importance',
      meaning: 'có tầm quan trọng tối cao, thiết yếu hàng đầu',
      contextSentence:
        'While some argue that there is no need for theatres and cinemas when it is possible to have access to online versions of everything, in my opinion, such facilities are still of paramount importance for both people and the economy.',
      paraphrase: 'crucial / vital / of the utmost significance',
      source: {
        book: 'Cam 21',
        test: 'Test 2',
        skill: 'Writing',
        part: 'Task 2',
      },
      topics: ['Culture', 'Economy', 'Society'],
      isWritingBank: true,
      srsLevel: 3,
      nextReviewAt: inTwoDays,
      createdAt: createdBase,
    },
    {
      id: 'seed-cam21-6',
      phrase: 'mechanisms in place',
      meaning: 'các cơ chế, quy định hoặc biện pháp đã được thiết lập sẵn',
      contextSentence:
        'Although there may be other mechanisms in place to achieve this common goal, I still stand firm with my reasons.',
      paraphrase: 'established systems / existing regulatory measures',
      source: {
        book: 'Cam 21',
        test: 'Test 1',
        skill: 'Writing',
        part: 'Task 2',
      },
      topics: ['Government', 'Policy', 'Education'],
      isWritingBank: true,
      srsLevel: 2,
      nextReviewAt: pastDue,
      createdAt: createdBase,
    },
  ];
}
