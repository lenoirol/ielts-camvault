import type { CardSource } from '../types/vocab';

export interface SamplePassage {
  id: string;
  title: string;
  source: CardSource;
  topics: string[];
  content: string;
}

export const SAMPLE_PASSAGES: SamplePassage[] = [
  {
    id: 'cam21-t1-rp2',
    title: 'Why we need silence (Section A–C)',
    source: { book: 'Cam 21', test: 'Test 1', skill: 'Reading', part: 'P2' },
    topics: ['Health', 'Urbanization', 'Environment'],
    content: `Humans are finely attuned to noise, and for good reason. From an evolutionary perspective, sounds give us vital information, helping us navigate the world and avoid danger. To help ensure loud or unexpected noises get the attention they deserve, our internal chemistry alters in response to them. Our blood pressure goes up, muscles tense and glands release hormones that prepare us for fight or flight. In the short term, this is a good thing. When we are exposed to too much noise over the long term, however, those responses can lead to a multitude of health issues, from sleep disturbance to even cardiovascular disease.

The World Health Organization has recently designated excessive noise as an 'underestimated threat' to public health, and has said that people living in cities such as Mumbai, Tokyo and Buenos Aires are being exposed to far more than the recommended 40 decibels of noise at night. A report from the European Environment Agency concluded that noise was an ongoing and widespread issue in Europe, with at least 1 in 5 people consistently exposed to levels considered harmful to health.

The good news is that several cities have been working to turn the volume down. Other cities have introduced noise-reducing road coatings, for instance, alongside greenery that muffles sound. Some solutions are more specific: Washington DC's ban on petrol-powered leaf blowers came into effect recently, while in New York City, legislation has been approved to fine people who modify their vehicles to make them noisier.`,
  },
  {
    id: 'cam21-t2-rp3',
    title: 'Artificial Intelligence & Solutionism',
    source: { book: 'Cam 21', test: 'Test 2', skill: 'Reading', part: 'P3' },
    topics: ['Technology', 'AI', 'Society'],
    content: `Over the past decade, artificial intelligence has moved from research laboratories into the centre of global policy debates. We are now seeing governments pledge support to national AI initiatives and compete in a technological race to dominate the burgeoning sector of machine learning.

Many tech commentators embrace 'AI solutionism' — the belief that given enough data and computing power, AI alone can solve humanity's most entrenched problems, from climate change to healthcare inequality. But, in fact, instead of supporting AI progress, this mindset actually jeopardises the value of machine intelligence by disregarding important AI safety principles and setting unrealistic expectations about what AI can really do for humanity.`,
  },
  {
    id: 'cam21-t1-rp3',
    title: 'Book review: The World of Sugar',
    source: { book: 'Cam 21', test: 'Test 1', skill: 'Reading', part: 'P3' },
    topics: ['History', 'Economy', 'Agriculture'],
    content: `Ulbe Bosma's The World of Sugar is a genuinely global history. Bosma discusses all the sugar-growing places of the world, beginning with Cuba and Java, the largest exporters of the early 20th century. But this is a history not just of cane sugar but also of beet sugar, an equally important form of traded sugar over the last hundred years. Beet sugar is grown mainly in Europe and the United States. It has also been massively subsidised and sold at artificially low prices on world markets, threatening the livelihood of producers of cane sugar.

The book provides a global labour history, investigating the wide range of labour regimes associated with growing sugar. Contrary to popular belief, cane sugar production was never just restricted to large, dedicated plantations owned by rich men. For example, in Java, a huge exporter of sugar in the early 20th century, sugar cane was grown together with rice in an extraordinarily labour-intensive way by small farmers.`,
  },
];
