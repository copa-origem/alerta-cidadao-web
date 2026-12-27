"use client"
import React, { useState, useEffect } from 'react';
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';

const containerStye = {
    width: "100%",
    height: "500px"
};

interface MapWithMarkerProps {
    onLocationChange: (coords: google.maps.LatLngLiteral) => void;
}

export function MapWithMarker({ onLocationChange }: MapWithMarkerProps) {
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""
    });

    const [center, setCenter] = useState({ lat: -12.9714, lng: -38.5014 });
    const [marker, setMarker] = useState<google.maps.LatLngLiteral | null>(null);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const userLocation = {
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude
                    };
                    setCenter(userLocation);
                    setMarker(userLocation);
                    onLocationChange(userLocation);
                }
            );
        }
    }, [onLocationChange]);

    const handleMapClick = (e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;
        const newPosition = {
            lat: e.latLng.lat(),
            lng: e.latLng.lng()
        };
        setMarker(newPosition);
        onLocationChange(newPosition);
    };

    if (!isLoaded) return <p>Carregando...</p>;

    return (
            <GoogleMap
                mapContainerStyle={containerStye}
                center={center}
                zoom={17}
                onClick={handleMapClick}
            >
                {marker && <Marker position={marker}/>}
            </GoogleMap>
    );

}
