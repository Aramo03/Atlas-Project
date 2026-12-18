import os
from django.conf import settings
from django.test import SimpleTestCase


REQUIRED_COUNTRY_KEYS = {
    "id",
    "name",
    "code",
    "region",
    "capital",
    "centroidLon",
    "centroidLat",
    "geometry",
}


class HealthApiTests(SimpleTestCase):
    def test_health_with_and_without_trailing_slash(self):
        expected = {
            "status": "ok",
            "service": "atlas-api",
            "territories": 241,
        }
        for url in ("/api/health", "/api/health/"):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json(), expected)

    def test_health_post_not_allowed(self):
        response = self.client.post("/api/health/")
        self.assertEqual(response.status_code, 405)
        self.assertIn("error", response.json())


class CountriesListApiTests(SimpleTestCase):
    def test_countries_list_with_and_without_trailing_slash(self):
        for url in ("/api/countries", "/api/countries/"):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, 200)
                data = response.json()
                self.assertIsInstance(data, list)
                self.assertEqual(len(data), 241)
                for item in data:
                    self.assertTrue(REQUIRED_COUNTRY_KEYS.issubset(item.keys()))

    def test_countries_search_by_name_armenia_first(self):
        response = self.client.get("/api/countries/?q=armenia")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertGreaterEqual(len(data), 1)
        self.assertEqual(data[0]["name"], "Armenia")
        self.assertEqual(data[0]["code"], "AM")
        self.assertEqual(data[0]["capital"], "Yerevan")

    def test_countries_search_by_capital_yerevan(self):
        response = self.client.get("/api/countries/?q=yerevan")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertGreaterEqual(len(data), 1)
        self.assertEqual(data[0]["name"], "Armenia")
        self.assertEqual(data[0]["capital"], "Yerevan")

    def test_countries_filter_by_region(self):
        response = self.client.get("/api/countries/?region=caucasus")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertGreaterEqual(len(data), 1)
        for item in data:
            self.assertIn("caucasus", item["region"].lower())

    def test_countries_combined_region_and_query_filter(self):
        response = self.client.get("/api/countries/?region=europe&q=paris")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertGreaterEqual(len(data), 1)
        self.assertEqual(data[0]["name"], "France")

    def test_countries_slim_removes_geometry_without_mutating_cache(self):
        for slim_value in ("1", "true"):
            with self.subTest(slim=slim_value):
                response = self.client.get(f"/api/countries/?slim={slim_value}")
                self.assertEqual(response.status_code, 200)
                data = response.json()
                self.assertEqual(len(data), 241)
                for item in data:
                    self.assertNotIn("geometry", item)

        # Verify cache was not mutated
        full_response = self.client.get("/api/countries/")
        self.assertEqual(full_response.status_code, 200)
        full_data = full_response.json()
        self.assertEqual(len(full_data), 241)
        self.assertIn("geometry", full_data[0])

    def test_countries_invalid_slim_returns_400(self):
        response = self.client.get("/api/countries/?slim=invalid")
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json())

    def test_countries_long_query_returns_400(self):
        long_q = "a" * 101
        response = self.client.get(f"/api/countries/?q={long_q}")
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json())

    def test_countries_long_region_returns_400(self):
        long_region = "a" * 101
        response = self.client.get(f"/api/countries/?region={long_region}")
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json())

    def test_countries_post_not_allowed(self):
        response = self.client.post("/api/countries/")
        self.assertEqual(response.status_code, 405)
        self.assertIn("error", response.json())


class CountryDetailApiTests(SimpleTestCase):
    def test_country_detail_by_id_armenia(self):
        for url in ("/api/countries/051", "/api/countries/051/"):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, 200)
                data = response.json()
                self.assertEqual(data["id"], "051")
                self.assertEqual(data["name"], "Armenia")
                self.assertIn("geometry", data)

    def test_country_detail_by_code_am_prefers_armenia(self):
        for url in ("/api/countries/AM/", "/api/countries/am/"):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, 200)
                data = response.json()
                self.assertEqual(data["name"], "Armenia")
                self.assertEqual(data["capital"], "Yerevan")

    def test_country_detail_slim_removes_geometry(self):
        response = self.client.get("/api/countries/ZW/?slim=1")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["name"], "Zimbabwe")
        self.assertNotIn("geometry", data)

    def test_country_detail_invalid_slim_returns_400(self):
        response = self.client.get("/api/countries/ZW/?slim=wrong")
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json())

    def test_country_detail_unknown_returns_404(self):
        response = self.client.get("/api/countries/UNKNOWN/")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"error": "Country not found"})

    def test_country_detail_delete_not_allowed(self):
        response = self.client.delete("/api/countries/AM/")
        self.assertEqual(response.status_code, 405)
        self.assertIn("error", response.json())


class RegionsApiTests(SimpleTestCase):
    def test_regions_summary_contract(self):
        for url in ("/api/regions", "/api/regions/"):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, 200)
                data = response.json()
                self.assertEqual(data["total_territories"], 241)
                self.assertEqual(data["total_regions"], 35)

                regions = data["regions"]
                self.assertEqual(len(regions), 35)
                self.assertEqual(sum(r["count"] for r in regions), 241)

                region_names = [r["region"] for r in regions]
                self.assertEqual(region_names, sorted(region_names))

                for region_item in regions:
                    sample_codes = region_item["sample_codes"]
                    self.assertGreaterEqual(len(sample_codes), 1)
                    self.assertLessEqual(len(sample_codes), 5)
                    self.assertEqual(len(sample_codes), len(set(sample_codes)))

    def test_regions_post_not_allowed(self):
        response = self.client.post("/api/regions/")
        self.assertEqual(response.status_code, 405)
        self.assertIn("error", response.json())


class SecurityAndConfigTests(SimpleTestCase):
    def test_debug_defaults_false_and_security_middleware_enabled(self):
        if "DJANGO_DEBUG" not in os.environ:
            self.assertFalse(settings.DEBUG)
        self.assertIn(
            "django.middleware.security.SecurityMiddleware",
            settings.MIDDLEWARE,
        )

    def test_error_responses_have_no_traceback(self):
        error_checks = [
            (self.client.get("/api/countries/?slim=bad"), 400),
            (self.client.get("/api/countries/NO_SUCH_COUNTRY/"), 404),
            (self.client.post("/api/health/"), 405),
        ]
        for response, expected_status in error_checks:
            with self.subTest(status=expected_status):
                self.assertEqual(response.status_code, expected_status)
                self.assertIn("error", response.json())
                self.assertNotIn("Traceback", response.content.decode("utf-8", errors="ignore"))
    def test_path_traversal_attempt_returns_404(self):
        from django.urls import Resolver404, resolve
        from api.data_loader import find_country

        with self.assertRaises(Resolver404):
            resolve("/api/countries/../settings.py/")

        self.assertIsNone(find_country("../settings.py"))


