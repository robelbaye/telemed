import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import io from 'socket.io-client';
import { useTranslation } from 'react-i18next';

const VideoCall = () => {
  const { roomId } = useParams();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const { t } = useTranslation();
  
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  
  // STUN servers for WebRTC
  const stunServers = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  useEffect(() => {
    // Initialize Socket.io connection
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);
    
    // Join the room
    newSocket.emit('join-room', roomId, 'user-id'); // In a real app, use actual user ID
    
    newSocket.on('user-connected', (userId) => {
      console.log('User connected:', userId);
      setIsConnected(true);
      startCall();
    });
    
    newSocket.on('offer', handleOffer);
    newSocket.on('answer', handleAnswer);
    newSocket.on('ice-candidate', handleIceCandidate);
    
    // Initialize WebRTC
    initializeWebRTC();
    
    return () => {
      newSocket.close();
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
    };
  }, [roomId]);
  
  const initializeWebRTC = async () => {
    try {
      // Create peer connection
      peerConnectionRef.current = new RTCPeerConnection(stunServers);
      
      // Handle ICE candidates
      peerConnectionRef.current.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit('ice-candidate', event.candidate);
        }
      };
      
      // Handle incoming tracks
      peerConnectionRef.current.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };
      
      // Get local media stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      // Add tracks to peer connection
      stream.getTracks().forEach(track => {
        peerConnectionRef.current.addTrack(track, stream);
      });
    } catch (error) {
      console.error('Error accessing media devices:', error);
    }
  };
  
  const startCall = async () => {
    try {
      // Create offer
      const offer = await peerConnectionRef.current.createOffer();
      await peerConnectionRef.current.setLocalDescription(offer);
      
      // Send offer through socket
      if (socket) {
        socket.emit('offer', offer);
      }
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  };
  
  const handleOffer = async (offer) => {
    try {
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(offer));
      
      // Create answer
      const answer = await peerConnectionRef.current.createAnswer();
      await peerConnectionRef.current.setLocalDescription(answer);
      
      // Send answer through socket
      if (socket) {
        socket.emit('answer', answer);
      }
    } catch (error) {
      console.error('Error handling offer:', error);
    }
  };
  
  const handleAnswer = async (answer) => {
    try {
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
    } catch (error) {
      console.error('Error handling answer:', error);
    }
  };
  
  const handleIceCandidate = async (candidate) => {
    try {
      await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (error) {
      console.error('Error adding ICE candidate:', error);
    }
  };
  
  const toggleMute = () => {
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      localVideoRef.current.srcObject.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };
  
  const toggleVideo = () => {
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      localVideoRef.current.srcObject.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };
  
  const endCall = () => {
    // In a real app, you would notify the other user and clean up resources
    window.location.href = '/dashboard';
  };

  return (
    <div className="video-call">
      <div className="video-container">
        <div className="remote-video-container">
          <video 
            ref={remoteVideoRef} 
            autoPlay 
            playsInline 
            className="remote-video"
          />
          {!isConnected && (
            <div className="connecting-message">
              ⏳ {t('connecting_to_doctor')}
            </div>
          )}
        </div>
        
        <div className="local-video-container">
          <video 
            ref={localVideoRef} 
            autoPlay 
            playsInline 
            muted 
            className="local-video"
          />
        </div>
      </div>
      
      <div className="call-controls">
        <button 
          className={`control-button ${isMuted ? 'active' : ''}`}
          onClick={toggleMute}
        >
          {isMuted ? '🔊 ' + t('unmute') : '🔇 ' + t('mute')}
        </button>
        
        <button 
          className={`control-button ${isVideoOff ? 'active' : ''}`}
          onClick={toggleVideo}
        >
          {isVideoOff ? '🎥 ' + t('video_on') : '📷 ' + t('video_off')}
        </button>
        
        <button 
          className="control-button end-call"
          onClick={endCall}
        >
          📞 {t('end_call')}
        </button>
      </div>
      
      <div className="call-info">
        <p>🆔 {t('room_id')}: {roomId}</p>
        <p>📊 {t('status')}: {isConnected ? '✅ ' + t('connected') : '⏳ ' + t('connecting')}</p>
      </div>
    </div>
  );
};

export default VideoCall;