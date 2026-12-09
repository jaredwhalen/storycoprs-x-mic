# Project Pages URL: https://jaredwhalen.github.io/storycoprs-x-mic/
BASE_PATH ?= /storycoprs-x-mic

.PHONY: github

github:
	BASE_PATH=$(BASE_PATH) npm run build
	rm -rf docs
	cp -r build docs
	touch docs/.nojekyll
	git add -A
	git commit -m "update github pages"
	git push -u origin HEAD
