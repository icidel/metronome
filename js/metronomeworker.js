// fallow-ignore-file unused-file
// This file is loaded dynamically as a Web Worker
var timerID=null;
var interval=100;

function startTimer() {
	console.log("starting");
	timerID=setInterval(function(){postMessage("tick");},interval);
}

function updateInterval(newInterval) {
	console.log("setting interval");
	interval=newInterval;
	console.log("interval="+interval);
	if (timerID) {
		clearInterval(timerID);
		timerID=setInterval(function(){postMessage("tick");},interval);
	}
}

function stopTimer() {
	console.log("stopping");
	clearInterval(timerID);
	timerID=null;
}

self.onmessage=function(e){
	if (e.data=="start") {
		startTimer();
	}
	else if (e.data.interval) {
		updateInterval(e.data.interval);
	}
	else if (e.data=="stop") {
		stopTimer();
	}
};

postMessage('hi there');
