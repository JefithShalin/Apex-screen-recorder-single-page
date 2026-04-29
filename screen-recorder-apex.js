// Page: Function and Global Variable Declaration

var mediaRecorder, recChunks = [], recStream, recBlobUrl;

function startRec() {
  navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
    .then(function(stream) {
      recStream  = stream;
      recChunks  = [];
      mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = function(e) {
        if (e.data.size > 0) recChunks.push(e.data);
      };

      mediaRecorder.onstop = function() {
        var blob = new Blob(recChunks, { type: 'video/webm' });
        recBlobUrl = URL.createObjectURL(blob);
        var vid = document.getElementById('previewVideo');
        vid.src = recBlobUrl;
        vid.style.display = 'block';
        document.getElementById('downloadBtn').style.display = 'inline-block';
        document.getElementById('recStatus').textContent = 'Done';
      };

      mediaRecorder.start(100);
      document.getElementById('startBtn').disabled  = true;
      document.getElementById('stopBtn').disabled   = false;
      document.getElementById('recStatus').textContent = 'Recording…';

      // Stop automatically if user closes screen share
      stream.getVideoTracks()[0].onended = stopRec;
    })
    .catch(function() {
      document.getElementById('recStatus').textContent = 'Permission denied';
    });
}

function stopRec() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
  if (recStream) recStream.getTracks().forEach(function(t) { t.stop(); });
  document.getElementById('startBtn').disabled = false;
  document.getElementById('stopBtn').disabled  = true;
}

function downloadRec() {
  if (!recBlobUrl) return;
  var a = document.createElement('a');
  a.href = recBlobUrl;
  a.download = 'recording-' + Date.now() + '.webm';
  a.click();
}
