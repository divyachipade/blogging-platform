
let notificationCount = 0;
let notificationClient = null;

function connectNotifications(userId) {
    if (!userId || !window.StompJs) {
        console.log("User ID किंवा STOMP library उपलब्ध नाही.");
        return;
    }

    if (notificationClient?.active) {
        return;
    }

    notificationClient = new StompJs.Client({
       brokerURL: `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/ws`,
        reconnectDelay: 5000,

        onConnect: function () {
            console.log("Notification WebSocket connected.");

            notificationClient.subscribe(
                `/topic/notifications/${userId}`,
                function (frame) {
                    notificationCount++;

                    const bell = document.getElementById("notificationBell");
                    const count = document.getElementById("notificationCount");

                    if (count) {
                        count.textContent = notificationCount;
                        count.classList.remove("hidden");
                    }

                    if (bell) {
                        showToast(frame.body, "info");
                    }
                }
            );
        },

        onStompError: function (frame) {
            console.error("STOMP error:", frame.headers.message);
        },

        onWebSocketError: function (error) {
            console.error("WebSocket error:", error);
        }
    });

    notificationClient.activate();
}

document.addEventListener("DOMContentLoaded", function () {
    if (typeof getUserId === "function") {
        connectNotifications(getUserId());
    }
});
