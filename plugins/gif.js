import axios from "axios";
var gif_default = {
  command: "gif",
  aliases: ["giphy", "searchgif"],
  category: "stickers",
  description: "Get a GIF based on a search term",
  usage: ".gif <search term>",
  async handler(sock, message, args, context) {
    const chatId = context.chatId || message.key.remoteJid;
    const query = args.join(" ");
    if (!query) {
      await sock.sendMessage(chatId, { text: "Please provide a search term for the GIF." }, { quoted: message });
      return;
    }
    const apiKey = process.env.GIPHY_API_KEY
      || context.config?.GIPHY_API_KEY
      || context.config?.giphyApiKey;
    if (!apiKey?.trim()) {
      await sock.sendMessage(chatId, {
        text: "GIF search is not configured. Set GIPHY_API_KEY in the bot's environment."
      }, { quoted: message });
      return;
    }
    try {
      const response = await axios.get("https://api.giphy.com/v1/gifs/search", {
        params: {
          api_key: apiKey.trim(),
          q: query,
          limit: 1,
          rating: "g"
        }
      });
      const gifData = response.data.data?.[0];
      if (!gifData) {
        await sock.sendMessage(chatId, { text: "No GIFs found for your search term." }, { quoted: message });
        return;
      }
      const mp4Url = gifData.images?.original_mp4?.mp4 || gifData.images?.fixed_height?.mp4;
      if (mp4Url) {
        await sock.sendMessage(chatId, {
          video: { url: mp4Url },
          mimetype: "video/mp4",
          gifPlayback: true,
          caption: `Here is your GIF for "${query}"`
        }, { quoted: message });
      } else {
        const gifUrl = gifData.images?.original?.url;
        if (!gifUrl) throw new Error("GIPHY returned no downloadable GIF");
        await sock.sendMessage(chatId, {
          document: { url: gifUrl },
          mimetype: "image/gif",
          fileName: `${query.replace(/[^\w-]+/g, "_")}.gif`,
          caption: `Here is your GIF for "${query}"`
        }, { quoted: message });
      }
    } catch (error) {
      console.error(
        "Error in gif command:",
        error.response?.status ? `GIPHY returned HTTP ${error.response.status}` : error.message
      );
      await sock.sendMessage(chatId, { text: "\u274C Failed to fetch GIF. Please try again later." }, { quoted: message });
    }
  }
};
export {
  gif_default as default
};
