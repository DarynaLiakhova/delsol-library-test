const SB_ON=false,CLIENT_VER=0,RCH=4000000,SESS="tp-sess-v1";
var REMOTE=false,remoteReady=false,ME=null,IS_M=false,rWarned={},pollT=null,pollBusy=false,rState={},rRemote={},rVer={},rPend={},rQ={},rBase={};
const rkey=x=>String(x),stable=o=>JSON.stringify(o),enc=s=>encodeURIComponent(s),SBX={sess:null},offline=async()=>{throw new Error("offline")};
const sbSave=()=>{},sbToken=offline,sbRaw=offline,authBack=()=>"",oncePass=()=>"",sb=new Proxy({},{get:()=>offline});
