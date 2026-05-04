// OpenClaw — 144 extensions registry
const EXTENSIONS = [
  // QA & Browser Automation
  {id:"playwright",      name:"Playwright",            cat:"QA & Testing",    desc:"Cross-browser end-to-end testing by Microsoft.",       install:"pip install playwright && playwright install", link:"https://playwright.dev"},
  {id:"cypress",         name:"Cypress",               cat:"QA & Testing",    desc:"Fast, reliable E2E testing for web apps.",              install:"npm install cypress",                           link:"https://cypress.io"},
  {id:"selenium",        name:"Selenium",              cat:"QA & Testing",    desc:"Classic browser automation framework.",                 install:"pip install selenium",                          link:"https://selenium.dev"},
  {id:"puppeteer",       name:"Puppeteer",             cat:"QA & Testing",    desc:"Headless Chrome Node.js API.",                         install:"npm install puppeteer",                         link:"https://pptr.dev"},
  {id:"webdriverio",     name:"WebdriverIO",           cat:"QA & Testing",    desc:"Next-gen browser/mobile automation.",                  install:"npm install webdriverio",                       link:"https://webdriver.io"},
  {id:"testcafe",        name:"TestCafe",              cat:"QA & Testing",    desc:"Node.js cross-browser end-to-end testing.",            install:"npm install testcafe",                          link:"https://testcafe.io"},
  {id:"nightwatch",      name:"Nightwatch.js",         cat:"QA & Testing",    desc:"Integrated E2E testing framework.",                    install:"npm install nightwatch",                        link:"https://nightwatchjs.org"},
  {id:"robot",           name:"Robot Framework",       cat:"QA & Testing",    desc:"Keyword-driven test automation.",                      install:"pip install robotframework",                    link:"https://robotframework.org"},
  {id:"postman",         name:"Postman",               cat:"QA & Testing",    desc:"API platform for building and testing APIs.",          install:"",                                              link:"https://www.postman.com/downloads/"},
  {id:"k6",              name:"k6",                    cat:"QA & Testing",    desc:"Modern load testing tool.",                            install:"npm install -g k6",                             link:"https://k6.io"},
  {id:"ghost",           name:"Ghost Inspector",       cat:"QA & Testing",    desc:"Automated browser test recorder & runner.",            install:"",                                              link:"https://ghostinspector.com"},
  {id:"percy",           name:"Percy",                 cat:"QA & Testing",    desc:"Visual testing and review platform.",                  install:"npm install @percy/cli",                        link:"https://percy.io"},
  {id:"applitools",      name:"Applitools",            cat:"QA & Testing",    desc:"AI-powered visual testing.",                           install:"npm install @applitools/eyes-selenium",         link:"https://applitools.com"},
  {id:"katalon",         name:"Katalon",               cat:"QA & Testing",    desc:"All-in-one test automation platform.",                 install:"",                                              link:"https://katalon.com"},
  {id:"hoppscotch",      name:"Hoppscotch",            cat:"QA & Testing",    desc:"Open-source API development ecosystem.",               install:"",                                              link:"https://hoppscotch.io"},
  {id:"insomnia",        name:"Insomnia",              cat:"QA & Testing",    desc:"HTTP & GraphQL client for API testing.",               install:"",                                              link:"https://insomnia.rest"},
  {id:"restassured",     name:"Rest Assured",          cat:"QA & Testing",    desc:"Java library for REST API testing.",                   install:"",                                              link:"https://rest-assured.io"},
  {id:"soapui",          name:"SoapUI",                cat:"QA & Testing",    desc:"API testing tool for SOAP and REST.",                  install:"",                                              link:"https://www.soapui.org"},
  {id:"locust",          name:"Locust",                cat:"QA & Testing",    desc:"Python-based load testing tool.",                      install:"pip install locust",                            link:"https://locust.io"},
  {id:"autocannon",      name:"Autocannon",            cat:"QA & Testing",    desc:"Fast Node.js HTTP benchmarking.",                      install:"npm install autocannon",                        link:"https://github.com/mcollina/autocannon"},

  // Testing Frameworks
  {id:"jest",            name:"Jest",                  cat:"Testing Frameworks", desc:"Delightful JavaScript testing.",                    install:"npm install jest",                              link:"https://jestjs.io"},
  {id:"mocha",           name:"Mocha",                 cat:"Testing Frameworks", desc:"Feature-rich JS test framework.",                   install:"npm install mocha",                             link:"https://mochajs.org"},
  {id:"chai",            name:"Chai",                  cat:"Testing Frameworks", desc:"BDD/TDD assertion library for Node.js.",             install:"npm install chai",                              link:"https://www.chaijs.com"},
  {id:"jasmine",         name:"Jasmine",               cat:"Testing Frameworks", desc:"Behavior-driven JS testing framework.",              install:"npm install jasmine",                           link:"https://jasmine.github.io"},
  {id:"vitest",          name:"Vitest",                cat:"Testing Frameworks", desc:"Blazing fast unit test framework for Vite.",         install:"npm install vitest",                            link:"https://vitest.dev"},
  {id:"pytest",          name:"pytest",                cat:"Testing Frameworks", desc:"Full-featured Python testing framework.",            install:"pip install pytest",                            link:"https://pytest.org"},
  {id:"unittest",        name:"unittest",              cat:"Testing Frameworks", desc:"Python's built-in testing framework.",              install:"",                                              link:"https://docs.python.org/3/library/unittest.html"},
  {id:"nose2",           name:"nose2",                 cat:"Testing Frameworks", desc:"Successor to nose for Python testing.",             install:"pip install nose2",                             link:"https://nose2.readthedocs.io"},
  {id:"cucumber",        name:"Cucumber",              cat:"Testing Frameworks", desc:"BDD testing with Gherkin syntax.",                  install:"npm install @cucumber/cucumber",                link:"https://cucumber.io"},
  {id:"ava",             name:"AVA",                   cat:"Testing Frameworks", desc:"Concurrent test runner for Node.js.",               install:"npm install ava",                               link:"https://avajs.dev"},
  {id:"tap",             name:"node-tap",              cat:"Testing Frameworks", desc:"Test Anything Protocol library for Node.",          install:"npm install tap",                               link:"https://node-tap.org"},
  {id:"sinon",           name:"Sinon.js",              cat:"Testing Frameworks", desc:"Standalone test spies, stubs and mocks.",           install:"npm install sinon",                             link:"https://sinonjs.org"},
  {id:"nock",            name:"Nock",                  cat:"Testing Frameworks", desc:"HTTP server mocking for Node.js.",                  install:"npm install nock",                              link:"https://github.com/nock/nock"},
  {id:"msw",             name:"Mock Service Worker",   cat:"Testing Frameworks", desc:"API mocking at network level.",                     install:"npm install msw",                               link:"https://mswjs.io"},
  {id:"supertest",       name:"Supertest",             cat:"Testing Frameworks", desc:"HTTP assertions library for Node.js.",              install:"npm install supertest",                         link:"https://github.com/ladjs/supertest"},

  // Code Quality
  {id:"eslint",          name:"ESLint",                cat:"Code Quality",    desc:"Pluggable JavaScript linter.",                         install:"npm install eslint",                            link:"https://eslint.org"},
  {id:"prettier",        name:"Prettier",              cat:"Code Quality",    desc:"Opinionated code formatter.",                          install:"npm install prettier",                          link:"https://prettier.io"},
  {id:"sonarqube",       name:"SonarQube",             cat:"Code Quality",    desc:"Continuous code inspection platform.",                 install:"",                                              link:"https://www.sonarsource.com/products/sonarqube/"},
  {id:"stylelint",       name:"Stylelint",             cat:"Code Quality",    desc:"Mighty CSS linter.",                                   install:"npm install stylelint",                         link:"https://stylelint.io"},
  {id:"pylint",          name:"Pylint",                cat:"Code Quality",    desc:"Python source code analyzer.",                         install:"pip install pylint",                            link:"https://pylint.org"},
  {id:"black",           name:"Black",                 cat:"Code Quality",    desc:"Uncompromising Python code formatter.",                install:"pip install black",                             link:"https://black.readthedocs.io"},
  {id:"flake8",          name:"Flake8",                cat:"Code Quality",    desc:"Python style guide enforcement.",                      install:"pip install flake8",                            link:"https://flake8.pycqa.org"},
  {id:"mypy",            name:"MyPy",                  cat:"Code Quality",    desc:"Optional static typing for Python.",                   install:"pip install mypy",                              link:"https://mypy-lang.org"},
  {id:"bandit",          name:"Bandit",                cat:"Code Quality",    desc:"Security linter for Python code.",                     install:"pip install bandit",                            link:"https://bandit.readthedocs.io"},
  {id:"semgrep",         name:"Semgrep",               cat:"Code Quality",    desc:"Fast, open-source static analysis.",                   install:"pip install semgrep",                           link:"https://semgrep.dev"},
  {id:"codeclimate",     name:"Code Climate",          cat:"Code Quality",    desc:"Automated code review for test coverage.",             install:"",                                              link:"https://codeclimate.com"},
  {id:"deepsource",      name:"DeepSource",            cat:"Code Quality",    desc:"Static analysis to detect bug risks.",                 install:"",                                              link:"https://deepsource.io"},
  {id:"codecov",         name:"Codecov",               cat:"Code Quality",    desc:"Code coverage reports and insights.",                  install:"pip install codecov",                           link:"https://codecov.io"},
  {id:"coveralls",       name:"Coveralls",             cat:"Code Quality",    desc:"Track code coverage over time.",                       install:"pip install coveralls",                         link:"https://coveralls.io"},
  {id:"typedoc",         name:"TypeDoc",               cat:"Code Quality",    desc:"TypeScript documentation generator.",                  install:"npm install typedoc",                           link:"https://typedoc.org"},

  // AI & ML Tools
  {id:"langchain",       name:"LangChain",             cat:"AI & ML",         desc:"Framework for LLM-powered applications.",              install:"pip install langchain",                         link:"https://langchain.com"},
  {id:"llamaindex",      name:"LlamaIndex",            cat:"AI & ML",         desc:"Data framework for LLM applications.",                 install:"pip install llama-index",                       link:"https://llamaindex.ai"},
  {id:"transformers",    name:"Transformers",          cat:"AI & ML",         desc:"Hugging Face state-of-the-art ML models.",             install:"pip install transformers",                      link:"https://huggingface.co/transformers"},
  {id:"openai",          name:"OpenAI SDK",            cat:"AI & ML",         desc:"Official Python/JS client for OpenAI API.",            install:"pip install openai",                            link:"https://openai.com"},
  {id:"anthropic",       name:"Anthropic SDK",         cat:"AI & ML",         desc:"Official client for Claude AI models.",                install:"pip install anthropic",                         link:"https://anthropic.com"},
  {id:"chromadb",        name:"ChromaDB",              cat:"AI & ML",         desc:"Open-source embedding database.",                      install:"pip install chromadb",                          link:"https://trychroma.com"},
  {id:"pinecone",        name:"Pinecone",              cat:"AI & ML",         desc:"Managed vector database for AI.",                      install:"pip install pinecone-client",                   link:"https://pinecone.io"},
  {id:"mlflow",          name:"MLflow",                cat:"AI & ML",         desc:"ML lifecycle management platform.",                    install:"pip install mlflow",                            link:"https://mlflow.org"},
  {id:"wandb",           name:"Weights & Biases",      cat:"AI & ML",         desc:"MLOps platform for model training.",                   install:"pip install wandb",                             link:"https://wandb.ai"},
  {id:"dvc",             name:"DVC",                   cat:"AI & ML",         desc:"Data version control for ML projects.",                install:"pip install dvc",                               link:"https://dvc.org"},
  {id:"optuna",          name:"Optuna",                cat:"AI & ML",         desc:"Hyperparameter optimization framework.",               install:"pip install optuna",                            link:"https://optuna.org"},
  {id:"sklearn",         name:"scikit-learn",          cat:"AI & ML",         desc:"Machine learning library for Python.",                 install:"pip install scikit-learn",                      link:"https://scikit-learn.org"},
  {id:"torch",           name:"PyTorch",               cat:"AI & ML",         desc:"Open-source ML framework by Meta.",                    install:"pip install torch",                             link:"https://pytorch.org"},
  {id:"tensorflow",      name:"TensorFlow",            cat:"AI & ML",         desc:"End-to-end open-source ML platform.",                  install:"pip install tensorflow",                        link:"https://tensorflow.org"},
  {id:"sentence",        name:"SentenceTransformers",  cat:"AI & ML",         desc:"Multilingual sentence embeddings.",                    install:"pip install sentence-transformers",              link:"https://sbert.net"},

  // Database Tools
  {id:"dbeaver",         name:"DBeaver",               cat:"Database",        desc:"Universal database manager and SQL client.",           install:"",                                              link:"https://dbeaver.io"},
  {id:"pgadmin",         name:"pgAdmin",               cat:"Database",        desc:"PostgreSQL management and administration.",            install:"pip install pgadmin4",                          link:"https://pgadmin.org"},
  {id:"mongocompass",    name:"MongoDB Compass",       cat:"Database",        desc:"GUI for MongoDB data exploration.",                    install:"",                                              link:"https://mongodb.com/products/compass"},
  {id:"redisinsight",    name:"RedisInsight",          cat:"Database",        desc:"Redis GUI management tool.",                           install:"",                                              link:"https://redis.com/redis-enterprise/redis-insight/"},
  {id:"tableplus",       name:"TablePlus",             cat:"Database",        desc:"Modern native database client.",                       install:"",                                              link:"https://tableplus.com"},
  {id:"prisma",          name:"Prisma",                cat:"Database",        desc:"Next-gen Node.js ORM.",                                install:"npm install prisma",                             link:"https://prisma.io"},
  {id:"drizzle",         name:"Drizzle ORM",           cat:"Database",        desc:"TypeScript ORM with zero dependencies.",               install:"npm install drizzle-orm",                       link:"https://orm.drizzle.team"},
  {id:"sqlalchemy",      name:"SQLAlchemy",            cat:"Database",        desc:"Python SQL toolkit and ORM.",                          install:"pip install sqlalchemy",                        link:"https://sqlalchemy.org"},
  {id:"alembic",         name:"Alembic",               cat:"Database",        desc:"Database migration tool for SQLAlchemy.",             install:"pip install alembic",                           link:"https://alembic.sqlalchemy.org"},
  {id:"redis",           name:"Redis-py",              cat:"Database",        desc:"Python client for Redis.",                             install:"pip install redis",                             link:"https://redis.io"},

  // API & Integration
  {id:"fastapi",         name:"FastAPI",               cat:"API & Backend",   desc:"High-performance Python web framework.",               install:"pip install fastapi uvicorn",                   link:"https://fastapi.tiangolo.com"},
  {id:"express",         name:"Express.js",            cat:"API & Backend",   desc:"Minimal Node.js web application framework.",           install:"npm install express",                           link:"https://expressjs.com"},
  {id:"graphql",         name:"GraphQL",               cat:"API & Backend",   desc:"Query language and runtime for APIs.",                 install:"pip install graphene",                          link:"https://graphql.org"},
  {id:"grpc",            name:"gRPC",                  cat:"API & Backend",   desc:"High-performance RPC framework by Google.",            install:"pip install grpcio",                            link:"https://grpc.io"},
  {id:"celery",          name:"Celery",                cat:"API & Backend",   desc:"Distributed task queue for Python.",                   install:"pip install celery",                            link:"https://docs.celeryq.dev"},
  {id:"pydantic",        name:"Pydantic",              cat:"API & Backend",   desc:"Data validation using Python type hints.",             install:"pip install pydantic",                          link:"https://pydantic.dev"},
  {id:"httpx",           name:"HTTPX",                 cat:"API & Backend",   desc:"Async HTTP client for Python.",                        install:"pip install httpx",                             link:"https://www.python-httpx.org"},
  {id:"aiohttp",         name:"aiohttp",               cat:"API & Backend",   desc:"Async HTTP client/server framework.",                  install:"pip install aiohttp",                           link:"https://docs.aiohttp.org"},
  {id:"mockoon",         name:"Mockoon",               cat:"API & Backend",   desc:"Easy API mocking desktop app.",                        install:"",                                              link:"https://mockoon.com"},
  {id:"ngrok",           name:"ngrok",                 cat:"API & Backend",   desc:"Secure tunnels to localhost.",                         install:"pip install pyngrok",                           link:"https://ngrok.com"},

  // Security
  {id:"owaspzap",        name:"OWASP ZAP",             cat:"Security",        desc:"Integrated web application security testing.",         install:"",                                              link:"https://zaproxy.org"},
  {id:"snyk",            name:"Snyk",                  cat:"Security",        desc:"Developer security platform.",                         install:"npm install snyk",                              link:"https://snyk.io"},
  {id:"trivy",           name:"Trivy",                 cat:"Security",        desc:"Comprehensive security vulnerability scanner.",        install:"",                                              link:"https://trivy.dev"},
  {id:"safety",          name:"Safety",                cat:"Security",        desc:"Python dependency vulnerability checker.",             install:"pip install safety",                            link:"https://pyup.io/safety/"},
  {id:"checkov",         name:"Checkov",               cat:"Security",        desc:"Static analysis for IaC security.",                   install:"pip install checkov",                           link:"https://checkov.io"},
  {id:"gitguardian",     name:"GitGuardian",           cat:"Security",        desc:"Detect secrets and credentials in code.",              install:"pip install ggshield",                          link:"https://gitguardian.com"},
  {id:"detect_secrets",  name:"detect-secrets",        cat:"Security",        desc:"Prevent secrets from entering your codebase.",        install:"pip install detect-secrets",                    link:"https://github.com/Yelp/detect-secrets"},
  {id:"cryptography",    name:"Cryptography",          cat:"Security",        desc:"Cryptographic recipes for Python.",                    install:"pip install cryptography",                      link:"https://cryptography.io"},
  {id:"pyjwt",           name:"PyJWT",                 cat:"Security",        desc:"JSON Web Tokens library for Python.",                  install:"pip install PyJWT",                             link:"https://pyjwt.readthedocs.io"},
  {id:"passlib",         name:"Passlib",               cat:"Security",        desc:"Password hashing library for Python.",                 install:"pip install passlib",                           link:"https://passlib.readthedocs.io"},

  // DevOps & CI/CD
  {id:"docker",          name:"Docker SDK",            cat:"DevOps",          desc:"Python SDK for Docker API.",                           install:"pip install docker",                            link:"https://docker.com"},
  {id:"kubectl",         name:"kubectl",               cat:"DevOps",          desc:"Kubernetes command-line tool.",                        install:"",                                              link:"https://kubernetes.io/docs/reference/kubectl/"},
  {id:"terraform",       name:"Terraform",             cat:"DevOps",          desc:"Infrastructure as code tool.",                         install:"",                                              link:"https://terraform.io"},
  {id:"ansible",         name:"Ansible",               cat:"DevOps",          desc:"IT automation platform.",                              install:"pip install ansible",                           link:"https://ansible.com"},
  {id:"fabric",          name:"Fabric",                cat:"DevOps",          desc:"Python library for SSH and remote execution.",         install:"pip install fabric",                            link:"https://fabfile.org"},
  {id:"invoke",          name:"Invoke",                cat:"DevOps",          desc:"Task execution tool for Python.",                      install:"pip install invoke",                            link:"https://pyinvoke.org"},
  {id:"github_actions",  name:"GitHub Actions SDK",    cat:"DevOps",          desc:"Interact with GitHub Actions from Python.",            install:"pip install PyGithub",                          link:"https://github.com/PyGithub/PyGithub"},
  {id:"paramiko",        name:"Paramiko",              cat:"DevOps",          desc:"SSH2 protocol library for Python.",                    install:"pip install paramiko",                          link:"https://paramiko.org"},
  {id:"supervisor",      name:"Supervisor",            cat:"DevOps",          desc:"Process control system for Unix.",                     install:"pip install supervisor",                        link:"http://supervisord.org"},
  {id:"watchdog",        name:"Watchdog",              cat:"DevOps",          desc:"Monitor filesystem events in Python.",                 install:"pip install watchdog",                          link:"https://github.com/gorakhargosh/watchdog"},

  // Monitoring & Observability
  {id:"sentry",          name:"Sentry",                cat:"Monitoring",      desc:"Error tracking and performance monitoring.",           install:"pip install sentry-sdk",                        link:"https://sentry.io"},
  {id:"prometheus",      name:"Prometheus Client",     cat:"Monitoring",      desc:"Python client for Prometheus metrics.",                install:"pip install prometheus-client",                 link:"https://prometheus.io"},
  {id:"opentelemetry",   name:"OpenTelemetry",         cat:"Monitoring",      desc:"Observability framework for cloud-native.",            install:"pip install opentelemetry-sdk",                 link:"https://opentelemetry.io"},
  {id:"loguru",          name:"Loguru",                cat:"Monitoring",      desc:"Python logging made simple and powerful.",             install:"pip install loguru",                            link:"https://loguru.readthedocs.io"},
  {id:"structlog",       name:"structlog",             cat:"Monitoring",      desc:"Structured logging for Python.",                       install:"pip install structlog",                         link:"https://structlog.org"},
  {id:"rich",            name:"Rich",                  cat:"Monitoring",      desc:"Rich text and beautiful formatting in terminal.",      install:"pip install rich",                              link:"https://rich.readthedocs.io"},
  {id:"icecream",        name:"IceCream",              cat:"Monitoring",      desc:"Sweet print debugging for Python.",                    install:"pip install icecream",                          link:"https://github.com/gruns/icecream"},
  {id:"py_spy",          name:"py-spy",                cat:"Monitoring",      desc:"Sampling profiler for Python programs.",               install:"pip install py-spy",                            link:"https://github.com/benfred/py-spy"},
  {id:"memory_profiler", name:"memory_profiler",       cat:"Monitoring",      desc:"Monitor memory usage of Python code.",                 install:"pip install memory_profiler",                   link:"https://github.com/pythonprofilers/memory_profiler"},
  {id:"scalene",         name:"Scalene",               cat:"Monitoring",      desc:"High-performance CPU/GPU/memory profiler.",            install:"pip install scalene",                           link:"https://github.com/plasma-umass/scalene"},

  // Documentation
  {id:"mkdocs",          name:"MkDocs",                cat:"Documentation",   desc:"Project documentation from Markdown files.",           install:"pip install mkdocs",                            link:"https://mkdocs.org"},
  {id:"sphinx",          name:"Sphinx",                cat:"Documentation",   desc:"Python documentation generator.",                      install:"pip install sphinx",                            link:"https://sphinx-doc.org"},
  {id:"pdoc",            name:"pdoc",                  cat:"Documentation",   desc:"Auto-generate API docs for Python.",                   install:"pip install pdoc",                              link:"https://pdoc.dev"},
  {id:"jsdoc",           name:"JSDoc",                 cat:"Documentation",   desc:"API documentation for JavaScript.",                    install:"npm install jsdoc",                             link:"https://jsdoc.app"},
  {id:"storybook",       name:"Storybook",             cat:"Documentation",   desc:"UI component explorer and documentation.",             install:"npx storybook init",                            link:"https://storybook.js.org"},
  {id:"docstring",       name:"docstring-to-markdown", cat:"Documentation",   desc:"Convert Python docstrings to Markdown.",               install:"pip install docstring-to-markdown",             link:"https://github.com/oprypin/docstring-to-markdown"},
  {id:"gitbook",         name:"GitBook",               cat:"Documentation",   desc:"Modern documentation platform.",                       install:"",                                              link:"https://gitbook.com"},
  {id:"swagger",         name:"Swagger UI",            cat:"Documentation",   desc:"OpenAPI specification UI.",                            install:"pip install flask-swagger-ui",                  link:"https://swagger.io"},
  {id:"redoc",           name:"ReDoc",                 cat:"Documentation",   desc:"OpenAPI-generated API reference docs.",                install:"npm install redoc",                             link:"https://redocly.com"},
  {id:"docsify",         name:"Docsify",               cat:"Documentation",   desc:"Generate documentation website on the fly.",           install:"npm install docsify-cli",                       link:"https://docsify.js.org"},

  // Data & Analysis
  {id:"pandas",          name:"Pandas",                cat:"Data & Analysis", desc:"Data analysis and manipulation tool.",                 install:"pip install pandas",                            link:"https://pandas.pydata.org"},
  {id:"numpy",           name:"NumPy",                 cat:"Data & Analysis", desc:"Fundamental package for scientific computing.",        install:"pip install numpy",                             link:"https://numpy.org"},
  {id:"matplotlib",      name:"Matplotlib",            cat:"Data & Analysis", desc:"Comprehensive Python plotting library.",               install:"pip install matplotlib",                        link:"https://matplotlib.org"},
  {id:"plotly",          name:"Plotly",                cat:"Data & Analysis", desc:"Interactive graphing library.",                        install:"pip install plotly",                            link:"https://plotly.com"},
  {id:"jupyter",         name:"Jupyter",               cat:"Data & Analysis", desc:"Interactive computing and data science.",              install:"pip install jupyter",                           link:"https://jupyter.org"},
  {id:"streamlit",       name:"Streamlit",             cat:"Data & Analysis", desc:"Turn data scripts into shareable web apps.",           install:"pip install streamlit",                         link:"https://streamlit.io"},
  {id:"polars",          name:"Polars",                cat:"Data & Analysis", desc:"Lightning-fast DataFrame library.",                    install:"pip install polars",                            link:"https://pola.rs"},
  {id:"dask",            name:"Dask",                  cat:"Data & Analysis", desc:"Parallel computing with Pandas-like API.",             install:"pip install dask",                              link:"https://dask.org"},
  {id:"arrow",           name:"PyArrow",               cat:"Data & Analysis", desc:"Python library for Apache Arrow.",                     install:"pip install pyarrow",                           link:"https://arrow.apache.org"},
  {id:"scipy",           name:"SciPy",                 cat:"Data & Analysis", desc:"Scientific computing library for Python.",             install:"pip install scipy",                             link:"https://scipy.org"},

  // Utilities & CLI
  {id:"typer",           name:"Typer",                 cat:"Utilities",       desc:"Build CLI apps with Python type hints.",               install:"pip install typer",                             link:"https://typer.tiangolo.com"},
  {id:"click",           name:"Click",                 cat:"Utilities",       desc:"Composable CLI framework for Python.",                 install:"pip install click",                             link:"https://click.palletsprojects.com"},
  {id:"tqdm",            name:"tqdm",                  cat:"Utilities",       desc:"Fast, extensible progress bar for Python.",            install:"pip install tqdm",                              link:"https://tqdm.github.io"},
  {id:"arrow_time",      name:"Arrow",                 cat:"Utilities",       desc:"Better dates and times for Python.",                   install:"pip install arrow",                             link:"https://arrow.readthedocs.io"},
  {id:"pendulum",        name:"Pendulum",              cat:"Utilities",       desc:"Python datetimes made easy.",                          install:"pip install pendulum",                          link:"https://pendulum.eustace.io"},
  {id:"schedule",        name:"Schedule",              cat:"Utilities",       desc:"Python job scheduling for humans.",                    install:"pip install schedule",                          link:"https://schedule.readthedocs.io"},
  {id:"celery2",         name:"APScheduler",           cat:"Utilities",       desc:"Advanced Python scheduler.",                           install:"pip install apscheduler",                       link:"https://apscheduler.readthedocs.io"},
  {id:"pydash",          name:"Pydash",                cat:"Utilities",       desc:"Python utility library like Lodash.",                  install:"pip install pydash",                            link:"https://pydash.readthedocs.io"},
  {id:"boltons",         name:"Boltons",               cat:"Utilities",       desc:"Set of pure-Python utilities.",                        install:"pip install boltons",                           link:"https://boltons.readthedocs.io"},
  {id:"toolz",           name:"Toolz",                 cat:"Utilities",       desc:"Functional programming utilities for Python.",         install:"pip install toolz",                             link:"https://toolz.readthedocs.io"},

  // Web & Frontend
  {id:"beautifulsoup",   name:"BeautifulSoup",         cat:"Web & Scraping",  desc:"HTML/XML parsing library for Python.",                 install:"pip install beautifulsoup4",                    link:"https://crummy.com/software/BeautifulSoup/"},
  {id:"scrapy",          name:"Scrapy",                cat:"Web & Scraping",  desc:"Fast web crawling and scraping framework.",            install:"pip install scrapy",                            link:"https://scrapy.org"},
  {id:"httpie",          name:"HTTPie",                cat:"Web & Scraping",  desc:"Modern user-friendly HTTP client.",                    install:"pip install httpie",                            link:"https://httpie.io"},
  {id:"playwright_scrape",name:"Playwright Scraper",   cat:"Web & Scraping",  desc:"Scrape JS-rendered pages with Playwright.",            install:"pip install playwright",                        link:"https://playwright.dev/python/"},
  {id:"mechanize",       name:"Mechanize",             cat:"Web & Scraping",  desc:"Stateful programmatic web browsing.",                  install:"pip install mechanize",                         link:"https://mechanize.readthedocs.io"},
  {id:"pyautogui",       name:"PyAutoGUI",             cat:"Web & Scraping",  desc:"GUI automation for Python.",                           install:"pip install pyautogui",                         link:"https://pyautogui.readthedocs.io"},
  {id:"lxml",            name:"lxml",                  cat:"Web & Scraping",  desc:"XML and HTML processing library.",                     install:"pip install lxml",                              link:"https://lxml.de"},
  {id:"cssselect",       name:"cssselect",             cat:"Web & Scraping",  desc:"CSS selectors for Python/lxml.",                       install:"pip install cssselect",                         link:"https://cssselect.readthedocs.io"},
  {id:"parsel",          name:"Parsel",                cat:"Web & Scraping",  desc:"XPath/CSS selectors for HTML/XML.",                    install:"pip install parsel",                            link:"https://parsel.readthedocs.io"},
  {id:"webdriver_manager",name:"WebDriver Manager",    cat:"Web & Scraping",  desc:"Automatic driver management for Selenium.",            install:"pip install webdriver-manager",                 link:"https://github.com/SergeyPirogov/webdriver_manager"},

  // File & System
  {id:"pathlib",         name:"pathlib (built-in)",    cat:"File & System",   desc:"Object-oriented filesystem paths.",                    install:"",                                              link:"https://docs.python.org/3/library/pathlib.html"},
  {id:"shutil",          name:"shutil (built-in)",     cat:"File & System",   desc:"High-level file operations.",                          install:"",                                              link:"https://docs.python.org/3/library/shutil.html"},
  {id:"watchfiles",      name:"watchfiles",            cat:"File & System",   desc:"Simple, modern file watching in Python.",              install:"pip install watchfiles",                        link:"https://watchfiles.helpmanual.io"},
  {id:"pyfilesystem",    name:"PyFilesystem2",         cat:"File & System",   desc:"Filesystem abstraction layer.",                        install:"pip install fs",                                link:"https://docs.pyfilesystem.org"},
  {id:"openpyxl",        name:"openpyxl",              cat:"File & System",   desc:"Read/write Excel 2010 xlsx/xlsm files.",               install:"pip install openpyxl",                          link:"https://openpyxl.readthedocs.io"},
  {id:"pypdf",           name:"PyPDF",                 cat:"File & System",   desc:"PDF library for reading and writing PDFs.",            install:"pip install pypdf",                             link:"https://pypdf.readthedocs.io"},
  {id:"pillow",          name:"Pillow",                cat:"File & System",   desc:"Python Imaging Library fork.",                         install:"pip install Pillow",                            link:"https://pillow.readthedocs.io"},
  {id:"python_docx",     name:"python-docx",           cat:"File & System",   desc:"Create and update Microsoft Word files.",              install:"pip install python-docx",                       link:"https://python-docx.readthedocs.io"},
  {id:"python_pptx",     name:"python-pptx",           cat:"File & System",   desc:"Create and update PowerPoint files.",                  install:"pip install python-pptx",                       link:"https://python-pptx.readthedocs.io"},
  {id:"gitpython",       name:"GitPython",             cat:"File & System",   desc:"Interact with Git repositories.",                      install:"pip install gitpython",                         link:"https://gitpython.readthedocs.io"},

  // Networking & Communication
  {id:"websockets",      name:"websockets",            cat:"Networking",      desc:"WebSocket server and client in Python.",                install:"pip install websockets",                        link:"https://websockets.readthedocs.io"},
  {id:"socket_io",       name:"python-socketio",       cat:"Networking",      desc:"Socket.IO server and client for Python.",              install:"pip install python-socketio",                   link:"https://python-socketio.readthedocs.io"},
  {id:"zmq",             name:"pyzmq",                 cat:"Networking",      desc:"Python bindings for ZeroMQ.",                          install:"pip install pyzmq",                             link:"https://pyzmq.readthedocs.io"},
  {id:"pika",            name:"Pika (RabbitMQ)",       cat:"Networking",      desc:"Python AMQP client for RabbitMQ.",                     install:"pip install pika",                              link:"https://pika.readthedocs.io"},
  {id:"kafka",           name:"kafka-python",          cat:"Networking",      desc:"Apache Kafka client for Python.",                      install:"pip install kafka-python",                      link:"https://kafka-python.readthedocs.io"},
  {id:"nats",            name:"nats.py",               cat:"Networking",      desc:"Python client for NATS messaging.",                    install:"pip install nats-py",                           link:"https://github.com/nats-io/nats.py"},
  {id:"boto3",           name:"Boto3 (AWS)",           cat:"Networking",      desc:"AWS SDK for Python.",                                  install:"pip install boto3",                             link:"https://boto3.amazonaws.com"},
  {id:"google_cloud",    name:"Google Cloud SDK",      cat:"Networking",      desc:"Python client for Google Cloud services.",             install:"pip install google-cloud",                      link:"https://cloud.google.com/python/docs"},
  {id:"azure_sdk",       name:"Azure SDK",             cat:"Networking",      desc:"Python SDK for Microsoft Azure.",                      install:"pip install azure",                             link:"https://azure.microsoft.com/en-us/develop/python/"},
  {id:"twilio",          name:"Twilio",                cat:"Networking",      desc:"Communications API (SMS, calls, etc.).",               install:"pip install twilio",                            link:"https://twilio.com"},
];

// Get unique categories
const ALL_CATS = ["All", ...new Set(EXTENSIONS.map(e => e.cat))];

// Track installed/enabled state (persisted in localStorage)
function getInstalled() {
  try { return JSON.parse(localStorage.getItem('oc_installed') || '{}'); } catch { return {}; }
}
function setInstalled(id, val) {
  const inst = getInstalled();
  inst[id] = val;
  localStorage.setItem('oc_installed', JSON.stringify(inst));
}
