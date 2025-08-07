## FEATURE:

We want to create a GitLab Pipeline MCP server using this repos template.

Model Context Protocol (MCP) will serve for automation of company's GitLab pipelins, to easily obtain information from AI agents about running GitLab pipelines and also about specific output from the pipeline - e.g. not only general job output, but also parsed tag / version from published image / built artifact / failed status of the job for further AI agent actions (e.g. assistance with pipeline debugging, automated tag commit to Kubernetes deployment manifest and deployment), launching new pipelines, etc.

### Minimal viable product

- A running, functional MCP server.
- Connecting to GitLab using personal access token, which will be passed per user, e.g. in the HTTP header, to support multiple users. MCP server must support configuring GITLAB_PERSONAL_ACCESS_TOKEN in its JSON config.
- Tools that are useful for basic knowledge about projects and their pipelines: list_projects, list_pipelines, list_jobs, get_job_status, get_job_output_tag, get_job_error, run_manual_job, create_pipeline, ...
- The MCP server web homepage can list some brief info, status, available tools (whatever it is standard/idiomatic for MCP server development).
- Deployable locally or into company environment that has access to GitLab - as a Docker container into a Kubernetes cluster.

## OTHER CONSIDERATIONS:

It doesn't have to be all built from scratch. Everything already exists (albeit maybe in a different form or with some other use-cases). You can get inspiration from, for example, https://github.com/zereight/gitlab-mcp and https://github.com/modelcontextprotocol/servers-archived/tree/main/src/gitlab and perform further refinements and customizations. Examples and basic index.ts are already prepared.

## EXAMPLES & DOCUMENTATION:

All examples are already referenced in prp_mcp_base.md - do any additional research as needed.
