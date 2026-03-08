const Filter = require("bad-words");
const filter = new Filter();

/**
 * Check if text contains profanity
 * @param {string} text
 * @returns {boolean}
 */
const isProfane = (text) => {
  try {
    return filter.isProfane(text);
  } catch {
    return false;
  }
};

/**
 * Clean profanity from text (replaces with ***)
 * @param {string} text
 * @returns {string}
 */
const clean = (text) => {
  try {
    return filter.clean(text);
  } catch {
    return text;
  }
};

module.exports = { isProfane, clean };
