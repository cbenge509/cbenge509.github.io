import {defineCollection, type SchemaContext} from 'astro:content';
import {glob} from 'astro/loaders';
import {z} from 'astro/zod';

/** The picture or moving figure a project is shown with. */
const figureName = z.enum([
  'attention',
  'typo',
  'leak',
  'map',
  'keypoints',
  'nuclei',
  'podcast',
  'flights',
]);
export type FigureName = z.infer<typeof figureName>;

const link = z.object({label: z.string(), url: z.string()});

/** One piece of a project page's story. */
const block = (image: SchemaContext['image']) =>
  z.discriminatedUnion('type', [
    z.object({type: z.literal('text'), text: z.string()}),
    z.object({type: z.literal('figure'), figure: figureName}),
    z.object({
      type: z.literal('image'),
      src: image(),
      alt: z.string(),
      caption: z.string(),
    }),
    z.object({
      type: z.literal('bars'),
      /** Read aloud in place of the chart. */
      label: z.string(),
      note: z.string(),
      /** The values at the left and right ends of the bar area. */
      start: z.number(),
      end: z.number(),
      rows: z.array(
        z.object({
          name: z.string(),
          value: z.number(),
          /** The number as printed, so "4.0" keeps its zero. */
          shown: z.string(),
          accent: z.boolean(),
        }),
      ),
    }),
  ]);

/** Projects. The file name is the page's address under /projects/. */
const projects = defineCollection({
  loader: glob({pattern: '*.yaml', base: './src/content/projects'}),
  schema: ({image}: SchemaContext) =>
    z.object({
      title: z.string(),
      /** The paragraph on the project's card. */
      card: z.string(),
      year: z.number(),
      order: z.number(),
      /** Show the card on the homepage. */
      home: z.boolean(),
      figure: figureName,
      /** The page's opening line, also its description for search engines. */
      lead: z.string(),
      when: z.string(),
      where: z.string(),
      people: z.string().optional(),
      part: z.string().optional(),
      links: z.array(link),
      sections: z.array(
        z.object({title: z.string(), blocks: z.array(block(image))}),
      ),
    }),
});

/** Papers and patents. The file name is the section's #anchor on /publications/. */
const publications = defineCollection({
  loader: glob({pattern: '*.yaml', base: './src/content/publications'}),
  schema: ({image}: SchemaContext) =>
    z.object({
      headline: z.string(),
      paragraphs: z.array(z.string()),
      title: z.string(),
      authors: z.string(),
      venue: z.string(),
      links: z.array(link),
      figure: z.enum(['stim', 'ticket', 'attention', 'comp', 'vm']),
      /** Picture of the paper's first page, for the fan at the top. */
      firstPage: image(),
      order: z.number(),
    }),
});

const yearItem = z.object({
  name: z.string(),
  year: z.number(),
  order: z.number(),
});

const awards = defineCollection({
  loader: glob({pattern: '*.yaml', base: './src/content/awards'}),
  schema: yearItem,
});

const certifications = defineCollection({
  loader: glob({pattern: '*.yaml', base: './src/content/certifications'}),
  schema: yearItem,
});

export const collections = {projects, publications, awards, certifications};
