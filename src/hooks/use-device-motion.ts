import { DeviceMotion, DeviceMotionMeasurement } from "expo-sensors";
import { useEffect, useState } from "react";

export const useDeviceMotion = () => {
    const [avl,setAvl] = useState<Boolean | null>(null);
    const [data,setData] = useState<DeviceMotionMeasurement[]>([]);

    
useEffect(() => {

    const getAvl = async () => {
        const isAvailable = await DeviceMotion.isAvailableAsync();
        setAvl(isAvailable);
    };

    getAvl();

    DeviceMotion.setUpdateInterval(500000);

    const subscription = DeviceMotion.addListener((event) => {
        setData([...data, event]);
    });

    return () => {
        subscription.remove();
    };
}, [data]);
    
    return {
        avl,
        data,
    };
}