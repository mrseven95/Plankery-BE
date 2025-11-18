export const trelloConfig = () => ({
  trello: {
    key: process.env.TRELLO_KEY,
    secret: process.env.TRELLO_SECRET,
    callbackUrl: process.env.TRELLO_CALLBACK_URL,
  },
});
