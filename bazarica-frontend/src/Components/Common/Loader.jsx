// components/Loader.jsx
export default function Loader({ size = 20 }) {
  const outerSize = size * 3; // ~80px
  const innerSize = size * 2; // ~50px

  return (
    <div className="flex justify-center items-center h-100">
      <div className="relative" style={{ width: `${outerSize}px`, height: `${outerSize}px` }}>
        {/* Outer Ring */}
        <div
          className="absolute inset-0 rounded-full animate-spin"
          style={{
            border: `${outerSize * 0.05}px solid rgba(255, 70, 71, 0.2)`,
            borderTopColor: '#FF4647',
            borderRightColor: 'rgba(255,70,71,0.5)',
            boxShadow: '0 0 8px rgba(255,70,71,0.4)',
          }}
        ></div>

        {/* Inner Ring */}
        <div
          className="absolute rounded-full animate-spin"
          style={{
            width: `${innerSize}px`,
            height: `${innerSize}px`,
            top: `${(outerSize - innerSize) / 2}px`,
            left: `${(outerSize - innerSize) / 2}px`,
            border: `${innerSize * 0.05}px solid rgba(255, 70, 71, 0.2)`,
            borderTopColor: '#FF8A8B',
            borderRightColor: 'rgba(255,70,71,0.4)',
            animationDuration: '0.7s',
            boxShadow: '0 0 6px rgba(255,70,71,0.3)',
          }}
        ></div>
      </div>
    </div>
  );
}
