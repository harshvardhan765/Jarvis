
          const API_URL = 'http://localhost:5000';
          const commandText = document.getElementById('commandText');
          const statusText = document.getElementById('statusText');
          const startBtn = document.getElementById('startBtn');
          const stopBtn = document.getElementById('stopBtn');
          const innerCircle = document.querySelector('.circle-inner');
          const connectionDot = document.getElementById('connectionDot');
          const connectionStatus = document.getElementById('connectionStatus');

          let recognition = null;

        // Check backend connection
        async function checkConnection() {
            try {
          
                const response = await fetch(`${API_URL}/api/health`);
                const data = await response.json();
                

                if (data.status === 'online') {
                    connectionDot.classList.add('online');
                    connectionStatus.textContent = 'Online';
                }
            } catch (error) {
                connectionDot.classList.remove('online');
                connectionStatus.textContent = 'Backend Offline';
                console.error('Backend connection failed:', error);
            }
        }

        // Send command to backend
        async function sendCommandToBackend(command) {
            try {
                console.log("Sending POST request to:", `${API_URL}/api/command`);
                statusText.textContent = "Processing command...";
                
                const response = await fetch(`${API_URL}/api/command`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ command: command })
                });
                
                console.log("Response status:", response.status);
                const data = await response.json();
                console.log("Response data:", data);
                
                if (data.status === 'success') {
                    commandText.textContent = data.message;
                    speak(data.message);
                    statusText.textContent = "Command executed successfully!";
                } else {
                    commandText.textContent = "Command not recognized";
                    speak("Sorry sir, I didn't understand that command.");
                    statusText.textContent = "Try: 'open youtube' or 'open calculator'";
                }
            } catch (error) {
                console.error('Detailed error:', error);
                commandText.textContent = "Connection error - check backend";
                speak("Sir, I'm having trouble connecting to my core systems.");
                statusText.textContent = "Make sure Python backend is running";
            }
        }

        // Check browser support
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            commandText.textContent = "Speech Recognition not supported in this browser 😔";
            startBtn.disabled = true;
        } else {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognition = new SpeechRecognition();
            
            recognition.continuous = false;
            recognition.lang = 'en-US';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            recognition.onstart = () => {
                innerCircle.classList.add('listening');
                statusText.textContent = "Listening...";
                commandText.textContent = "Speak now...";
                startBtn.classList.add('hidden');
                stopBtn.classList.remove('hidden');
            };

            recognition.onresult = (event) => {
                const command = event.results[0][0].transcript;
                commandText.textContent = `"${command}"`;
                console.log("Voice command received:", command);

                // Stop recognition immediately
                recognition.stop();

                // Handle built-in commands first, then send to backend
                setTimeout(() => {
                    let handled = false;

                    if (command.toLowerCase().includes("hello") || command.toLowerCase().includes("hi")) {
                        commandText.textContent = "Hello sir! How may I assist you today?";
                        speak("Hello sir! How may I assist you today?");
                        statusText.textContent = "Waiting for command...";
                        handled = true;
                    } else if (command.toLowerCase().includes("time")) {
                        const reply = "The current time is " + new Date().toLocaleTimeString();
                        commandText.textContent = reply;
                        speak(reply);
                        statusText.textContent = "Waiting for command...";
                        handled = true;
                    } else if (command.toLowerCase().includes("date")) {
                        const reply = "Today is " + new Date().toLocaleDateString();
                        commandText.textContent = reply;
                        speak(reply);
                        statusText.textContent = "Waiting for command...";
                        handled = true;
                    } else if (command.toLowerCase().includes("thank")) {
                        commandText.textContent = "You're most welcome, sir!";
                        speak("You're most welcome, sir!");
                        statusText.textContent = "Waiting for command...";
                        handled = true;
                    } else if (command.toLowerCase().includes("creator")) {
                        commandText.textContent = "my creator is david";
                        speak("my creator is david");
                        statusText.textContent = "Waiting for command...";
                        handled = true;
                    } else if (command.toLowerCase().includes("who are you")) {
                        commandText.textContent = "I am JARVIS, your personal intelligent assistant.";
                        speak("I am JARVIS, your personal intelligent assistant.");
                        statusText.textContent = "Waiting for command...";
                        handled = true;
                    }

                    // If not a built-in command, send to backend
                    if (!handled) {
                        console.log("Sending to backend:", command);
                        sendCommandToBackend(command);
                    }
                }, 300);
            };

            recognition.onend = () => {
                innerCircle.classList.remove('listening');
                if (statusText.textContent === "Listening...") {
                    statusText.textContent = "Waiting for command...";
                }
                startBtn.classList.remove('hidden');
                stopBtn.classList.add('hidden');
            };

            recognition.onerror = (event) => {
                commandText.textContent = "Error: " + event.error;
                statusText.textContent = "Something went wrong...";
                innerCircle.classList.remove('listening');
                startBtn.classList.remove('hidden');
                stopBtn.classList.add('hidden');
            };
        }

        // Start listening
        startBtn.addEventListener('click', () => {
            if (recognition) {
                recognition.start();
            }
        });

        // Stop button
        stopBtn.addEventListener('click', () => {
            if (recognition) {
                recognition.stop();
            }
        });

        // Text to Speech
        function speak(text) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.95;
            utterance.pitch = 0.8;
            utterance.volume = 1;
            speechSynthesis.speak(utterance);
        }

        // Initial connection check and periodic checks
        checkConnection();
        setInterval(checkConnection, 5000);
 