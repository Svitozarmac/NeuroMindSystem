# This file orchestrates the AI agents and tasks for the NMS AI Agents system

from datetime import datetime

from crewai import Agent, Crew, Process, Task
from crewai.project import CrewBase, agent, crew, task
import os
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# LLMs
from langchain_openai import ChatOpenAI  # ChatGPT
from langchain_anthropic import ChatAnthropic  # Claude
from langchain_community.chat_models import ChatOllama  # local Ollama

# Tools
from crewai_tools import SerperDevTool, WebsiteSearchTool

# Backend API configuration
BACKEND_API_URL = os.getenv("BACKEND_API_URL", "http://localhost:3000")

@CrewBase
class NmsAiAgents():
    """NmsAiAgents crew"""

    # The paths to the YAML config files
    agents_config = 'config/agents.yaml'
    tasks_config = 'config/tasks.yaml'

    # Initialize tools
    serper_tool = SerperDevTool(
        n_results=10,
        country='us',
        locale='en'
    )
    web_scraper = WebsiteSearchTool()

    # Initialize LLMs with error handling
    try:
        claude_llm = ChatAnthropic(
            model="claude-sonnet-4-20250514",
            temperature=0.3,
            max_tokens=4096,
            anthropic_api_key=os.getenv("ANTHROPIC_API_KEY")
        )
    except Exception as e:
        print(f"Error: Could not initialize Claude: {e}")
        claude_llm = None
    try:
        chatgpt_llm = ChatOpenAI(
            model="gpt-4o-mini",
            temperature=0.3,
            max_tokens=4096,
            openai_api_key=os.getenv("OPENAI_API_KEY")
        )
    except Exception as e:
        print(f"Error: Could not initialize ChatGPT: {e}")
        chatgpt_llm = None
    try:
        ollama_llm = ChatOllama(
            model="llama2",
            temperature=0.3,
            base_url=os.getenv("OLLAMA_HOST", "http://localhost:11434")
        )
    except Exception as e:
        print(f"Error: Could not initialize Ollama: {e}")
        ollama_llm = None

    ############################################################
    # Agents
    ############################################################
    @agent
    def medical_researcher(self) -> Agent:
        """
        Medical news researcher for healthcare professionals.
        Uses Claude LLM with Serper search tool to find the latest dementia research.
        """
        return Agent(
            config=self.agents_config['medical_researcher']   # All the setup comes from YAML
        )


    @agent
    def patient_researcher(self) -> Agent:
        return Agent(
            config=self.agents_config['patient_researcher']
        )

    @agent
    def risk_calculator(self) -> Agent:
        return Agent(
            config=self.agents_config['risk_calculator']
        )

    @agent
    def formatter(self) -> Agent:
        return Agent(
            config=self.agents_config['formatter']
        )

    ############################################################
    # Tasks
    ############################################################

    @task
    def research_medical_news(self) -> Task:
        return Task(
            config=self.tasks_config['research_medical_news']
        )

    @task
    def research_patient_news(self) -> Task:
        return Task(
            config=self.tasks_config['research_patient_news']
        )

    @task
    def calculate_dementia_risk(self) -> Task:
        return Task(
            config=self.tasks_config['calculate_dementia_risk']
        )

    @task
    def format_medical_news(self) -> Task:
        return Task(
            config=self.tasks_config['format_medical_news']
        )

    @task
    def format_patient_news(self) -> Task:
        return Task(
            config=self.tasks_config['format_patient_news']
        )

    @task
    def format_risk_report(self) -> Task:
        return Task(
            config=self.tasks_config['format_risk_report']
        )

    ############################################################
    # Crews - separate workflows
    ############################################################
    @crew
    def news_research_crew(self) -> Crew:
        """
        Crew for daily news research and formatting.

        Workflow:
        1. Medical researcher searches clinical sources
        2. Patient researcher searches patient resources
        3. Formatter creates React Web output (medical news)
        4. Formatter creates Android Mobile output (patient news)

        Called by Node.js backend via main.py when news is stale.
        """

        return Crew(
            agents=[
                self.medical_researcher(),
                self.patient_researcher(),
                self.formatter()
            ],
            tasks=[
                self.research_medical_news(),
                self.research_patient_news(),
                self.format_medical_news(),
                self.format_patient_news()
            ],
            process=Process.sequential,
            verbose=True
        )

    @crew
    def risk_assessment_crew(self) -> Crew:
        """
        Crew for patient risk assessment.

        Workflow:
        1. Risk calculator analyzes speech data using Ollama LLM
        2. Formatter creates dual-format report (Web + Mobile)

        Triggered when patient completes speech recording in NMS-Mobile.
        """
        return Crew(
            agents=[
                self.risk_calculator(),
                self.formatter()
            ],
            tasks=[
                self.calculate_dementia_risk(),
                self.format_risk_report()
            ],
            process=Process.sequential,
            verbose=True,
            memory=True,
            cache=False  # Don't cache risk assessments (unique per patient)
        )

    @crew
    def crew(self) -> Crew:
        """
        Default crew - returns news research workflow.
        This is used when calling NmsAiAgents().crew() without specifying which crew.
        """
        return self.news_research_crew()


