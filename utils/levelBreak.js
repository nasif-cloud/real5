const { cards } = require('../data/cards');

const LEVEL_BREAK_EMOJI = '<:MAXstarlevel:1505618736516825180>';

function getCardsForCharacter(characterName) {
  const name = characterName.toLowerCase();
  return cards.filter(c =>
    !c.artifact && !c.ship && (
      c.character.toLowerCase() === name ||
      (Array.isArray(c.alias) && c.alias.some(a => a.toLowerCase() === name))
    )
  );
}

function qualifiesForLevelBreak(user, characterName) {
  const characterCards = getCardsForCharacter(characterName);
  if (characterCards.length < 5) return false;
  const ownedIds = new Set((user.ownedCards || []).map(e => e.cardId));
  return characterCards.every(c => ownedIds.has(c.id));
}

function checkAndGrantLevelBreaks(user) {
  const newBreaks = [];
  const existingBreaks = new Set(user.levelBreaks || []);
  const ownedIds = new Set((user.ownedCards || []).map(e => e.cardId));
  const ownedCharacters = new Set();
  for (const cardId of ownedIds) {
    const cardDef = cards.find(c => c.id === cardId);
    if (cardDef && !cardDef.artifact && !cardDef.ship) {
      ownedCharacters.add(cardDef.character);
    }
  }
  for (const characterName of ownedCharacters) {
    if (existingBreaks.has(characterName)) continue;
    if (qualifiesForLevelBreak(user, characterName)) {
      newBreaks.push(characterName);
    }
  }
  if (newBreaks.length > 0) {
    user.levelBreaks = [...existingBreaks, ...newBreaks];
    if (typeof user.markModified === 'function') user.markModified('levelBreaks');
  }
  return newBreaks;
}

async function sendLevelBreakDM(client, userId, newBreaks) {
  if (!newBreaks || !newBreaks.length) return;
  try {
    const discordUser = await client.users.fetch(userId).catch(() => null);
    if (!discordUser) return;
    const { EmbedBuilder } = require('discord.js');
    const characterList = newBreaks.map(n => `${LEVEL_BREAK_EMOJI} **${n}**`).join('\n');
    const embed = new EmbedBuilder()
      .setColor('#FFFFFF')
      .setTitle('Level Break Unlocked!')
      .setDescription(`You've collected all cards for the following character(s) and unlocked **Level Break**:\n\n${characterList}\n\nThese cards can now be leveled beyond their maximum level!`);
    await discordUser.send({ embeds: [embed] }).catch(() => {});
  } catch (e) {}
}

function getLevelBreakXpCost(fromLevel, maxLevel) {
  if (fromLevel < maxLevel) return 100;
  return 100 + (fromLevel - maxLevel + 1) * 100;
}

function applyXpWithLevelBreak(currentLevel, currentXp, xpGained, maxLevel, hasLevelBreak) {
  let level = currentLevel;
  let remaining = currentXp + xpGained;
  const cap = hasLevelBreak ? 9999 : maxLevel;
  while (level < cap) {
    const cost = getLevelBreakXpCost(level, maxLevel);
    if (remaining >= cost) {
      remaining -= cost;
      level++;
    } else {
      break;
    }
  }
  if (!hasLevelBreak && level >= maxLevel) {
    level = maxLevel;
    remaining = 0;
  }
  return { level, xp: remaining };
}

module.exports = {
  LEVEL_BREAK_EMOJI,
  getCardsForCharacter,
  qualifiesForLevelBreak,
  checkAndGrantLevelBreaks,
  sendLevelBreakDM,
  getLevelBreakXpCost,
  applyXpWithLevelBreak,
};
