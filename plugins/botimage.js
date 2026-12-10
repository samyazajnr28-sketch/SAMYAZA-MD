import setppCommand from "./setpp.js";

export default {
  ...setppCommand,
  command: "botimage",
  aliases: ["setbotimage"],
  description: "Set or update the bot profile picture (owner only)",
  usage: ".botimage (reply to an image)"
};
