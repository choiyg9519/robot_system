import React, { useEffect, useRef, useState } from "react";
import * as THREE from 'three'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'


// 각 오브젝트의 Rotation 값 설정
function AxisRotation(mesh: any, rotation: any) {
    mesh.rotation.x = rotation[0]
    mesh.rotation.y = rotation[1]
    mesh.rotation.z = rotation[2]
}

let move = [0.042, 0.042, 0.015]
let rate = [0.004, 0.0015, 0.0035]
// let move = [0.045, 0.05, 0.035]
// let rate = [0.0075, 0.003, 0.005]

function AxisPositionX(mesh: any, setLocation: any, location: any, move: any, data: any, rate: any) {

    if (mesh.current.position.x < (data * rate) - move) {
        mesh.current.position.x += move

        setLocation(true)
    }
    else if (mesh.current.position.x > (data * rate) + move) {
        mesh.current.position.x -= move
        setLocation(false)
    }
    else if (mesh.current.position.x == data * rate) {
        mesh.current.position.x += 0
    }

}

function AxisPositionY(mesh: any, setLocation: any, location: any, move: any, data: any, rate: any) {

    if (mesh.current.position.y < (-data * rate) - move) {
        mesh.current.position.y += move
        setLocation(true)

    } else if (mesh.current.position.y > (-data * rate) + move) {
        mesh.current.position.y -= move
        setLocation(false)

    }
    else if (mesh.current.position.y == -data * rate) {
        mesh.current.position.y += 0
    }
}

function AxisPositionZ(mesh: any, setLocation: any, location: any, move: any, data: any, rate: any) {
    if (mesh.current.position.z < (data * rate) - move) {
        mesh.current.position.z += move

        setLocation(true)
    }
    else if (mesh.current.position.z > (data * rate) + move) {
        mesh.current.position.z -= move
        setLocation(false)
    }
    else if (mesh.current.position.z == data * rate) {
        mesh.current.position.z += 0
    }
}

function X_Axis(props: any) {

    const box = useRef();
    const [geometry, setGeometry] = useState<any>();
    const x_fbx = useLoader(GLTFLoader, '/gltf/x_axis.glb')

    if (!geometry) {
        const scene = x_fbx.scene.clone(true)
        setGeometry(scene)
    }

    const primitiveProps = {
        object: geometry,
        position: props.position,
        scale: props.scale
    }

    const mesh = useRef<THREE.Mesh>(null)
    const [location, setLocation] = useState(true)
    useFrame((state, delta) => {

        if (mesh.current) {

            AxisRotation(mesh.current, [0, 0, 0])
            AxisPositionX(mesh, setLocation, location, move[0], props.value[0], rate[0])

            mesh.current.position.y = 0
            mesh.current.position.z = 0
        }
    })

    return (
        <mesh ref={mesh}>
            <primitive ref={box} {...primitiveProps} />
        </mesh>
    )
}

function Y_Axis(props: any) {
    const box = useRef();
    const [geometry, setGeometry] = useState<any>();
    const y_fbx = useLoader(GLTFLoader, '/gltf/y_axis.glb')

    if (!geometry) {
        const scene = y_fbx.scene.clone(true)
        setGeometry(scene)
    }

    const primitiveProps = {
        object: geometry,
        position: props.position,
        scale: props.scale
    }

    const mesh = useRef<THREE.Mesh>(null)
    const [location, setLocation] = useState(true)
    const [z_location, z_setLocation] = useState(true)

    useFrame((state, delta) => {

        if (mesh.current) {
            AxisRotation(mesh.current, [0, 0, 0])
            AxisPositionX(mesh, setLocation, location, move[0], props.value[0], rate[0])
            AxisPositionZ(mesh, z_setLocation, z_location, move[2], props.value[1], rate[2])

            mesh.current.position.y = 0
        }
    })

    return (
        <mesh ref={mesh}>
            <primitive ref={box} {...primitiveProps} />
        </mesh>
    )
}

function YS_Axis(props: any) {
    const box = useRef();
    const [geometry, setGeometry] = useState<any>();
    const y_fbx = useLoader(GLTFLoader, '/gltf/ys_axis.glb')

    if (!geometry) {
        const scene = y_fbx.scene.clone(true)
        setGeometry(scene)
    }

    const primitiveProps = {
        object: geometry,
        position: props.position,
        scale: props.scale
    }

    const mesh = useRef<THREE.Mesh>(null)
    const [location, setLocation] = useState(true)
    const [z_location, z_setLocation] = useState(true)

    useFrame((state, delta) => {

        if (mesh.current) {
            AxisRotation(mesh.current, [0, 0, 0])
            AxisPositionX(mesh, setLocation, location, move[0], props.value[0], rate[0])
            AxisPositionZ(mesh, z_setLocation, z_location, move[2], props.value[3], rate[2])

            mesh.current.position.y = 0

        }
    })

    return (
        <mesh ref={mesh}>
            <primitive ref={box} {...primitiveProps} />
        </mesh>
    )
}

function Y_Axis2(props: any) {
    const box = useRef();
    const [geometry, setGeometry] = useState<any>();
    const y_fbx = useLoader(GLTFLoader, '/gltf/y_axis2.glb')

    if (!geometry) {
        const scene = y_fbx.scene.clone(true)
        setGeometry(scene)
    }

    const primitiveProps = {
        object: geometry,
        position: props.position,
        scale: props.scale
    }

    const mesh = useRef<THREE.Mesh>(null)
    const [location, setLocation] = useState(true)
    const [z_location, z_setLocation] = useState(true)
    const [y_location, y_setLocation] = useState(true)

    useFrame((state, delta) => {

        if (mesh.current) {
            AxisRotation(mesh.current, [0, 0, 0])
            AxisPositionX(mesh, setLocation, location, move[0], props.value[0], rate[0])
            AxisPositionY(mesh, y_setLocation, y_location, move[1], props.value[2], rate[1])
            AxisPositionZ(mesh, z_setLocation, z_location, move[2], props.value[1], rate[2])
        }
    })

    return (
        <mesh ref={mesh}>
            <primitive ref={box} {...primitiveProps} />
        </mesh>
    )
}


function YS_Axis2(props: any) {
    const box = useRef();
    const [geometry, setGeometry] = useState<any>();
    const y_fbx = useLoader(GLTFLoader, '/gltf/ys_axis2.glb')

    if (!geometry) {
        const scene = y_fbx.scene.clone(true)
        setGeometry(scene)
    }

    const primitiveProps = {
        object: geometry,
        position: props.position,
        scale: props.scale
    }

    const mesh = useRef<THREE.Mesh>(null)
    const [location, setLocation] = useState(true)
    const [z_location, z_setLocation] = useState(true)
    const [y_location, y_setLocation] = useState(true)

    useFrame((state, delta) => {

        if (mesh.current) {
            AxisRotation(mesh.current, [0, 0, 0])
            AxisPositionX(mesh, setLocation, location, move[0], props.value[0], rate[0])
            AxisPositionY(mesh, y_setLocation, y_location, move[1], props.value[4], rate[1])
            AxisPositionZ(mesh, z_setLocation, z_location, move[2], props.value[3], rate[2])
        }
    })

    return (
        <mesh ref={mesh}>
            <primitive ref={box} {...primitiveProps} />
        </mesh>
    )
}


function Z_Axis(props: any) {
    const box = useRef()
    const z_fbx = useLoader(GLTFLoader, '/gltf/z_axis.glb')

    const [geometry, setGeometry] = useState<any>();

    const mesh = useRef<THREE.Mesh>(null)

    if (!geometry) {
        const scene = z_fbx.scene.clone(true)
        setGeometry(scene)
    }


    const primitiveProps = {
        object: geometry,
        position: props.position,
        scale: props.scale,
    }

    return (
        <mesh ref={mesh} >
            <primitive ref={box} {...primitiveProps} />
        </mesh>

    )
}


function Chuck(props: any) {
    const box = useRef();
    const [geometry, setGeometry] = useState<any>();
    const y_fbx = useLoader(GLTFLoader, '/gltf/chuck.glb')

    if (!geometry) {
        const scene = y_fbx.scene.clone(true)
        setGeometry(scene)
    }

    const primitiveProps = {
        object: geometry,
        position: props.position,
        scale: props.scale
    }

    const mesh = useRef<THREE.Mesh>(null)
    const [location, setLocation] = useState(true)
    const [z_location, z_setLocation] = useState(true)
    const [y_location, y_setLocation] = useState(true)

    useFrame((state, delta) => {

        if (mesh.current) {
            AxisRotation(mesh.current, [0, 0, 0])
            AxisPositionX(mesh, setLocation, location, move[0], props.value[0], rate[0])
            AxisPositionY(mesh, y_setLocation, y_location, move[1], props.value[2], rate[1])
            AxisPositionZ(mesh, z_setLocation, z_location, move[2], props.value[1], rate[2])
        }
    })

    return (
        <mesh ref={mesh}>
            <primitive ref={box} {...primitiveProps} />
        </mesh>
    )
}

const Controls = () => {
    const { camera, gl } = useThree();
    const controls = useRef<OrbitControls>();

    useEffect(() => {
        // OrbitControls 설정
        controls.current = new OrbitControls(camera, gl.domElement);
        controls.current.enableDamping = true; // 부드러운 감속
        controls.current.dampingFactor = 0.25;
        controls.current.rotateSpeed = 0.7; // 회전 속도 설정
        controls.current.update();

        return () => {
            // 컴포넌트 언마운트 시 컨트롤 해제
            if (controls.current) {
                controls.current.dispose();
            }
        };
    }, [camera, gl]);

    return null;
};

export default function useRobot(props: any) {
    const [item, setItem] = useState<any>([]) //로봇 움직임
    const [conn, setConn] = useState(false) // 로봇 데이터 송신 여부


    useEffect(() => {

        if (props.data.length > 0) {
            let data = props.data

            let moveArr = new Array(5).fill(0)
            let moveData = data.filter((i: any) => i.fa_idx == props.count)

            if (moveData.length > 0) {
                moveArr = moveData.map((i: any) => (!!i.value ? i.value : 0))

                console.log(moveArr)

                setConn(true)
                setItem(moveArr)
            } else {
                setConn(false)
                setItem(new Array(5).fill(0))
            }

            // console.log(moveData)

            // if (moveData.length > 0) {
            //     moveData = moveData.map((i: any, index: any) => {
            //         let moveName = i.sensor
            //         let moveValue = i.value

            //         if (moveName.includes('보조')) {
            //             if (moveValue >= 655.30) {
            //                 moveArr[index] = 0
            //                 moveArr[index - 1] = 0
            //             } else {
            //                 moveArr[index] = 0
            //                 moveArr[index - 1] = Number(moveValue) * 655.36 + Number(moveArr[index - 1])
            //             }
            //         } else {
            //             moveArr[index] = Number(moveValue)
            //         }

            //         return i
            //     })

            //     setItem(moveArr)
            //     setConn(true)
            // } else {
            //     setConn(false)
            //     setItem(new Array(8).fill(0))
            // }
        } else {
            setConn(false)
            setItem(new Array(5).fill(0))
        }

    }, [props.data, props.count])


    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>

            <Canvas key={props.count} camera={{ fov: 40, position: [5, 2, 10] }}>
                <ambientLight intensity={1} />
                <directionalLight position={[-10, 10, -2]} intensity={2} />
                <Controls />
                <X_Axis position={[-1.5, -1.5, 0]} scale={0.006} value={item} />
                <Z_Axis position={[-1.5, -1.5, 0]} scale={0.006} value={item} />
                <Y_Axis position={[-1.5, -1.5, 0]} scale={0.006} value={item} />
                <Y_Axis2 position={[-1.5, -1.5, 0]} scale={0.006} value={item} />
                <YS_Axis position={[-1.5, -1.5, 0]} scale={0.006} value={item} />
                <YS_Axis2 position={[-1.5, -1.5, 0]} scale={0.006} value={item} />
                <Chuck position={[-1.5, -1.5, 0]} scale={0.006} value={item} />
            </Canvas>
            {!conn && (
                // 연결 실패 화면
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0, 0, 0, 0.5)', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <span style={{ fontSize: '24px', fontWeight: 400 }}>연결시도중</span>
                </div>
            )}
        </div>

    )
}