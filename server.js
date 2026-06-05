

const WebSocket = require("ws");

const PORT = process.env.PORT || 3001;

const wss = new WebSocket.Server({
  port: PORT
});

console.log(`🚀 WebSocket running on port ${PORT}`);

let esp32Client = null;

wss.on("connection", (ws) => {

  console.log("✅ CLIENT CONNECTED");

  ws.on("message", (msg) => {

    let data;

    try{
      data = JSON.parse(msg.toString());
    }
    catch(err){
      console.log("❌ INVALID JSON");
      return;
    }

    // ==========================
    // REGISTER ESP32
    // ==========================
    if(data.from === "esp32_register"){

      esp32Client = ws;

      console.log("🔌 ESP32 REGISTERED");

      return;
    }

    // ==========================
    // DASHBOARD → ESP32
    // ==========================
    if(data.from === "dashboard"){

      console.log("📤 DASHBOARD COMMAND:", data);

      if(
        esp32Client &&
        esp32Client.readyState === WebSocket.OPEN
      ){

        esp32Client.send(
          JSON.stringify(data)
        );

      }

    }

    // ==========================
    // ESP32 → DASHBOARD
    // ==========================
    else if(data.from === "esp32"){

      console.log("📡 ESP32 SENSOR:", data);

      wss.clients.forEach((client)=>{

        if(
          client !== esp32Client &&
          client.readyState===WebSocket.OPEN
        ){

          client.send(JSON.stringify(data));

        }

      });

    }

  });

  ws.on("close",()=>{

    console.log("❌ CLIENT DISCONNECTED");

    if(ws===esp32Client){

      esp32Client=null;

      console.log("ESP32 OFFLINE");

    }

  });

});