import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Canva from './Canva';

export default function App() {
    return (
        <Canvas style={{ width: '100vw', height: '100vh' }} camera={{ position: [0, 2, 5] }}>
            <ambientLight intensity={1} />
            <directionalLight position={[5, 5, 5]} intensity={2} />
            <Canva />
            <OrbitControls makeDefault />
        </Canvas>
    );
}