import Camera from 'react-html5-camera-photo';
import 'react-html5-camera-photo/build/css/index.css';
import heic2any from 'heic2any';

const CameraInput = (
  props = {
    onCapture: (file) => {
      // console.log(file);
    },
  },
) => {
  const handleTakePhoto = async (dataUri) => {
    try {
      const response = await fetch(dataUri);
      const blob = await response.blob();
      if (blob.type === 'image/heic' || blob.type === 'image/heif') {
        const jpegBlob = await heic2any({
          blob: blob,
          toType: 'image/jpeg',
          quality: 1,
        });

        const file = new File([jpegBlob], 'camera_capture.jpg', {
          type: 'image/jpeg',
        });
        props.onCapture(file);
      } else {
        const file = new File([blob], 'camera_capture.jpg', {
          type: blob.type,
        });
        props.onCapture(file);
      }
    } catch (error) {
      console.error('Error processing image:', error);
    }
  };

  return (
    <Camera
      isMaxResolution
      onTakePhoto={(dataUri) => handleTakePhoto(dataUri)}
      idealFacingMode="environment"
    />
  );
};

export default CameraInput;
