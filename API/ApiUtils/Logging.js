function info(...messageList) {
    const timestamp = new Date().toISOString();
    console.log(`[INFO] [${timestamp}]`, ...messageList);
}

function error(...messageList) {
    const timestamp = new Date().toISOString();
    console.error(`[ERROR] [${timestamp}]`, ...messageList);
}

module.exports = {
    info,
};