import slap from './src/commands/Fun/slap.js';
import kiss from './src/commands/Fun/kiss.js';
import { Collection } from 'discord.js';
import { createMockInteraction } from './src/utils/messageAdapter.js';
import { compactEmbed } from './src/utils/embeds.js';

const AUTHOR_ID = '111111111111111112';
const TARGET_ID = '123456789012345678';
const BOT_ID = '333333333333333333';

function makeMember(id, bot = false) {
  return {
    id,
    user: { id, username: `user${id.slice(-4)}`, tag: `user#${id.slice(-4)}`, bot },
    permissions: { has: () => true },
    roles: { highest: { position: 1, name: 'role' } },
  };
}

const author = makeMember(AUTHOR_ID);
const target = makeMember(TARGET_ID);
const guild = {
  id: '999999999999999999',
  ownerId: '111111111111111111',
  roles: { everyone: { id: '222222222222222222' } },
  members: {
    me: makeMember(BOT_ID, true),
    cache: new Collection([[AUTHOR_ID, author], [TARGET_ID, target]]),
    fetch: async () => target,
  },
};
author.guild = guild;
target.guild = guild;

const client = { user: { id: BOT_ID }, guilds: { cache: new Map() } };

async function runPrefix(command, content, args) {
  const sent = [];
  const message = {
    id: '555555555555555555',
    content,
    author: author.user,
    member: author,
    guild,
    channel: {
      id: '444444444444444444',
      toString: () => '<#444444444444444444>',
      send: async (payload) => {
        sent.push(payload);
        return { deletable: true, delete: async () => {} };
      },
      permissionsFor: () => ({ has: () => true }),
    },
    client,
    mentions: { users: new Map(), members: new Map() },
    createdTimestamp: Date.now(),
    createdAt: new Date(),
    deletable: true,
    delete: async () => {},
  };

  const interaction = createMockInteraction(message, command.data, args);
  await command.execute(interaction, null, client);
  return sent[0] ?? interaction._responseCoordinator.getReplyMessage?.();
}

for (const [name, command, args] of [
  ['slap', slap, [`<@${TARGET_ID}>`]],
  ['slap (no target)', slap, []],
  ['kiss', kiss, [`<@${TARGET_ID}>`]],
  ['kiss (no target)', kiss, []],
]) {
  const payload = await runPrefix(command, `!${name}`, args);
  if (!payload) {
    console.log(name, 'NO PAYLOAD');
    continue;
  }
  const embed = payload.embeds?.[0]?.toJSON?.() ?? payload.embeds?.[0] ?? null;
  console.log(name, '=>', JSON.stringify(embed));
}

console.log('invalid command embed:', JSON.stringify(compactEmbed('No command available for `!nope`. Try `!help` to see what I can do.', 'error').toJSON()));
console.log('loaded:', [slap, kiss].map((c) => c.data.name).join(', '));
