#!/bin/bash

echo "Starting Resume Optimizer Platform..."
echo

echo "Installing backend dependencies..."
npm install

echo
echo "Installing frontend dependencies..."
cd client
npm install
cd ..

echo
echo "Starting backend server..."
gnome-terminal --title="Backend Server" -- bash -c "npm run dev; exec bash" &

echo
echo "Starting frontend server..."
gnome-terminal --title="Frontend Server" -- bash -c "npm run client; exec bash" &

echo
echo "Both servers are starting..."
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo
echo "Press Enter to exit this launcher..."
read
