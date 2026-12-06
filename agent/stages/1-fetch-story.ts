import { getStory } from '../jira/client';

async function main() {
  const key = process.argv[2]; // the word typed after the script name
  if (!key) {
    console.error('Usage: npx tsx agent/stages/1-fetch-story.ts <STORY-KEY>');
    process.exit(1);
  }
  const story = await getStory(key);
  console.log(JSON.stringify(story, null, 2));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
