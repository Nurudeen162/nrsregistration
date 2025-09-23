import app from './app.js';
import { config } from './config/index.js';
import axios from 'axios';
import os from 'os'
import dotenv from 'dotenv';
dotenv.config();

app.listen(config.port, () => {
  console.log(`Server running on :${config.port}`);
});
const INSTANCE_ID = `${os.hostname()}:${process.env.APP_NAME}:4008`;

async function registerWithEureka() {
  const instance = {
    instance: {
      instanceId: INSTANCE_ID,
      hostName: os.hostname(),
      app: process.env.APP_NAME,
      ipAddr: '10.2.252.69',
      status: 'UP',
      port: { '$': 4008, '@enabled': true },
      vipAddress: process.env.APP_NAME,
      dataCenterInfo: {
        '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
        name: 'MyOwn'
      }
    }
  };

  try {
    const res = await axios.post(`${process.env.EUREKA_SERVER}/apps/${process.env.APP_NAME}`, instance, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (res.status === 204) {
      console.log('Registered with Eureka');
    }
  } catch (err) {
    console.log(err)
    console.error('Error registering with Eureka:', err.response?.status, err.response?.data);
  }
}

async function sendHeartbeat() {
  try {
    const res = await axios.put(`${process.env.EUREKA_SERVER}/apps/${process.env.APP_NAME}/${INSTANCE_ID}`);
    if (res.status === 200) {
      console.log('Sent heartbeat');
    }
  } catch (err) {
    console.error('Heartbeat failed:', err.response?.status);
  }
}

async function discoverService(appName) {
  try {
    const res = await axios.get(`${process.env.EUREKA_SERVER}/apps/${appName.toUpperCase()}`);
    const instances = res.data.application.instance;
    console.log(`Found ${instances.length} instance(s) of ${appName}`);
    instances.forEach(inst => {
      console.log(`→ ${inst.hostName}:${inst.port['$']}`);
    });
  } catch (err) {
    console.error('Discovery failed:', err.response?.status);
  }
}

// Main registration + heartbeat + discovery loop
async function start() {
  await registerWithEureka();

  // Send heartbeat every 30 seconds
  setInterval(sendHeartbeat, 30_000);

  // Optional: Discover another service
  // setInterval(() => discoverService('some-other-service'), 60_000);
}

start();