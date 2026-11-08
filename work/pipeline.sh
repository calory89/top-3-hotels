#!/bin/bash
# Full rebuild of generated data + homepage from the original base (run from repo root).
set -e
cp /tmp/cat_pre_cities.json src/generated/catalogue-packed.json 2>/dev/null || true
git checkout -q src/generated/home.html 2>/dev/null || git show 9d55ee8076:src/generated/home.html > src/generated/home.html
python3 work/build-cities.py tl1oUodefnTenaD3t jN5pyVxfijEbEtFqC MuOQkBFB4AhDjw2yM S1CJ7cdqIjiT1Yq8P | tail -1
python3 work/build-seo.py | tail -1
python3 work/build-extras.py JMzlZEov9csVptfi9 BePGcgQWpHZtFxoKD tl1oUodefnTenaD3t jN5pyVxfijEbEtFqC dH1HLzIPG8I37xqkV mpUs0uaDbRyJI2zIw MuOQkBFB4AhDjw2yM S1CJ7cdqIjiT1Yq8P | tail -2
python3 work/fix-images.py
python3 work/build-more.py
python3 work/build-blog.py | tail -1
python3 work/build-home-v2.py
python3 work/build-social.py
python3 work/build-ux.py
python3 work/build-home-v4.py
python3 work/build-home-v5.py
python3 work/build-v6.py
