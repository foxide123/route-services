import { OpenAPIRoute } from "chanfana";
import { routeService } from "../RouteService";
import { AppContext } from "../types";

const gpxPath = `https://pub-da6996f7034649bdbaff5d4fe21fbc2f.r2.dev/Lemkivska-Kobiouka-Bikepacking-Route.gpx`

export class RouteGet extends OpenAPIRoute{
    async handle(c: AppContext){
        const response = await routeService.convertGPXToGeoJSON(gpxPath)
        routeService.calculateTotalElevation(response);
        routeService.calculateTotalDistance(response);
        await routeService.getFeatureGeojson(gpxPath);
        return response;
    }
}