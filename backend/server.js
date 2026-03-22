const { createServer } = require("./create-server");

const hostname = "127.0.0.1";
const port = Number(process.env.PORT || 3000);

const server = createServer();

server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}`);
});
