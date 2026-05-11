import * as toGeoJSON from "@mapbox/togeojson";

class RouteService{

    async convertGPXToGeoJSON(gpxPath: string){
        let DOMParser = require('xmldom').DOMParser;

        try{
            const response = await fetch(gpxPath);
            if(!response.ok){
                throw new Error(`Response status: ${response.status}`)
            }

            const gpxText = await response.text();
            
            var dom = new DOMParser().parseFromString(gpxText, "text/xml");
            const geojson = toGeoJSON.gpx(dom);
            
            let coordinates: any[] = [];
            let waypoints: any[] = [];
            geojson['features'].forEach((feature:any) => {
                if(feature.geometry.type == "LineString"){
                    let coordinate: {
                        'lon': any,
                        'lat': any,
                        'ele': any
                    } = {'lon': 0, 'lat': 0, 'ele': 0};

                    feature.geometry.coordinates.forEach((coord:any) => {
                        coordinate['lon'] = coord[0];
                        coordinate['lat'] = coord[1];
                        coordinate['ele'] = coord[2];
                        coordinates.push({
                            'lon': coord[0],
                            'lat': coord[1],
                            'ele': coord[2]
                        });
                    })
                }
                else if(feature.geometry.type == "Point"){
                    waypoints.push(feature);
                }
            })

 
            return geojson;
        }catch(error){
            console.error(error instanceof Error ? error.message : error);
        }
    }

    toRadians (degree:any){
        return degree * (Math.PI / 180);
    }

    calculateTotalDistance(geojson: any){
        const R = 6371000 // Earth radius in meters

        geojson['features'].forEach((feature:any) => {
            if(feature.geometry.type == "LineString"){
                if(!feature.geometry?.coordinates) return;

                const coordinates = feature.geometry.coordinates;
                let totalDistance = 0;

                    for(let i=0; i<coordinates.length-1; i++){
                        const current = coordinates[i];
                        const next = coordinates[i+1];

                        if(!current || !next) continue;

                        const currentLat = current[1] ?? 0;
                        const currentLon = current[0] ?? 0;

                        const nextLat = next[1] ?? 0;
                        const nextLon = next[0] ?? 0;

                        let dLat = this.toRadians(nextLat - currentLat);
                        let dLon = this.toRadians(nextLon - currentLon);
                        let a = Math.sin(dLat / 2) ** 2
                        + Math.cos(this.toRadians(currentLat)) * Math.cos(this.toRadians(nextLat)) * Math.sin(dLon / 2) ** 2;
                
                        totalDistance += R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                    }
            }
        })
    }

    smoothElevations(coordinates: any[], windowSize = 3) {
        return coordinates.map((coord, index) => {
    
            let start = Math.max(0, index - Math.floor(windowSize / 2));
            let end = Math.min(
                coordinates.length,
                index + Math.floor(windowSize / 2) + 1
            );
    
            let slice = coordinates.slice(start, end);
    
            let avg =
                slice.reduce((sum, p) => sum + (p[2] || 0), 0)
                / slice.length;
    
            return [
                coord[0],
                coord[1],
                avg
            ];
        });
    }

    calculateTotalElevation(geojson: any){
        const threshold = 1;
        const geojsonObject = geojson;
        geojsonObject['features'].forEach((feature:any) => {
            if(feature.geometry.type == "LineString"){
                if(!feature.geometry?.coordinates) return;

                const coordinates = this.smoothElevations(feature.geometry.coordinates);
                let elevationTotal = 0;
                let descentTotal = 0;

                    for(let i=0; i<coordinates.length-1; i++){
                        const current = coordinates[i];
                        const next = coordinates[i+1];

                        if(!current || !next) continue;

                        const currentElevation = current[2] ?? 0;
                        const nextElevation = next[2] ?? 0;

                        const delta = nextElevation - currentElevation;

                        if (delta > threshold) {
                            elevationTotal += delta;
                        }
                        else if (delta < -threshold) {
                            descentTotal += Math.abs(delta);
                        }
                    }


                return;
            }
        })
    }

    async getFeatureGeojson(gpxPath: any){
        let waypoints = [];
        let DOMParser = require('xmldom').DOMParser;


        try{
            const response = await fetch(gpxPath);
            if(!response.ok){
                throw new Error(`Response status: ${response.status}`)
            }

            const gpxText = await response.text();
            
            var xmlDoc = new DOMParser().parseFromString(gpxText, "text/xml");

            const wptArray = xmlDoc.getElementsByTagName("wpt");

            let waypoints = [];

            for(let i=0; i<wptArray.length; i++){
                const wpt = wptArray[i];

                console.log("LAT:", wpt.getAttribute("lat"));
                console.log("LON:", wpt.getAttribute("lon"));
                
                const name =
                wpt.getElementsByTagName("name")[0]?.textContent;
        
                const extensions =
                    wpt.getElementsByTagName("extensions")[0];
            
                const category =
                    extensions
                        ?.getElementsByTagName("bikepacking:category")[0]
                        ?.textContent;
            
                console.log(name);
                console.log(category);
                waypoints.push({
                    'lat': wpt.getAttribute("lat"),
                    'lon': wpt.getAttribute("lon"),
                    'name': name,
                    'category': category
                })
            }


            const geojson = {
                    type: 'FeatureCollection',
                    features: waypoints.map((waypoint) => (
                        {
                            type: 'Feature',
                            properties: {
                                name: waypoint.name,
                                category: waypoint.category
                            },
                            geometry: {
                                type: 'Point',
                                coordinates: [parseFloat(waypoint.lon), parseFloat(waypoint.lat)],
                            }
                        }
                    ))
            }

            return geojson;


        }catch(error){
            console.error(error instanceof Error ? error.message : error);
            throw new Error("Failed to retrieve route waypoints");
        }

    }

}
export const routeService = new RouteService();